#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include <Wire.h>
#include <Adafruit_CCS811.h>

#include "config.h"


// =====================================================
// Sensors
// =====================================================

DHT dht(DHT_PIN, DHT_TYPE);
Adafruit_CCS811 ccs;


// =====================================================
// Wi-Fi Connection
// =====================================================

void connectWiFi()
{
    Serial.println();
    Serial.println("Connecting to Wi-Fi...");

    WiFi.mode(WIFI_STA);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

    int attempts = 0;

    while (WiFi.status() != WL_CONNECTED && attempts < 30)
    {
        delay(500);
        Serial.print(".");
        attempts++;
    }

    Serial.println();

    if (WiFi.status() == WL_CONNECTED)
    {
        Serial.println("Wi-Fi connected!");

        Serial.print("ESP32 IP address: ");
        Serial.println(WiFi.localIP());

        Serial.print("Signal strength: ");
        Serial.print(WiFi.RSSI());
        Serial.println(" dBm");
    }
    else
    {
        Serial.println("ERROR: Wi-Fi connection failed!");
    }
}


// =====================================================
// Send Sensor Data
// =====================================================

void sendSensorData(
    float temperature,
    float humidity,
    int co2,
    int tvoc
)
{
    if (WiFi.status() != WL_CONNECTED)
    {
        Serial.println("Wi-Fi disconnected.");

        connectWiFi();

        if (WiFi.status() != WL_CONNECTED)
        {
            Serial.println("Could not reconnect to Wi-Fi.");
            return;
        }
    }

    HTTPClient http;

    Serial.println();
    Serial.println("Sending data to backend...");

    http.begin(SERVER_URL);

    http.addHeader("Content-Type", "application/json");

    String jsonData = "{";

    jsonData += "\"temperature\":";
    jsonData += String(temperature, 2);

    jsonData += ",\"humidity\":";
    jsonData += String(humidity, 2);

    jsonData += ",\"co2\":";
    jsonData += String(co2);

    jsonData += ",\"tvoc\":";
    jsonData += String(tvoc);

    jsonData += ",\"fruit\":\"Unknown\"";

    jsonData += "}";

    Serial.print("JSON sent: ");
    Serial.println(jsonData);

    int httpResponseCode = http.POST(jsonData);

    Serial.print("HTTP response code: ");
    Serial.println(httpResponseCode);

    if (httpResponseCode > 0)
    {
        String response = http.getString();

        Serial.println("Backend response:");
        Serial.println(response);
    }
    else
    {
        Serial.print("HTTP request failed: ");
        Serial.println(
            http.errorToString(httpResponseCode)
        );
    }

    http.end();
}


// =====================================================
// Setup
// =====================================================

void setup()
{
    Serial.begin(SERIAL_BAUD);

    delay(30000);

    Serial.println();
    Serial.println("==============================");
    Serial.println("   FRUIT QUALITY MONITOR");
    Serial.println("==============================");


    // Start I2C
    Serial.println();
    Serial.println("Starting I2C...");

    Wire.begin(I2C_SDA, I2C_SCL);

    Serial.println("I2C started.");


    // Start DHT11
    Serial.println();
    Serial.println("Starting DHT11...");

    dht.begin();

    Serial.println("DHT11 started.");


    // Start CCS811
    Serial.println();
    Serial.println("Starting CCS811...");

    if (!ccs.begin())
    {
        Serial.println("ERROR: CCS811 NOT FOUND!");

        Serial.println("Check VCC, GND, SDA, SCL and WAK.");

        while (1)
        {
            delay(1000);
        }
    }

    Serial.println("CCS811 detected!");


    // Wait for CCS811
    Serial.println("Waiting for CCS811...");

    while (!ccs.available())
    {
        delay(100);
    }

    Serial.println("CCS811 ready!");


    // Connect Wi-Fi
    Serial.println();
    connectWiFi();


    Serial.println();
    Serial.println("All systems ready!");
    Serial.println("==============================");
}


// =====================================================
// Main Loop
// =====================================================

void loop()
{
    delay(SEND_INTERVAL);


    // Read DHT11
    float temperature = dht.readTemperature();
    float humidity = dht.readHumidity();

    if (isnan(temperature) || isnan(humidity))
    {
        Serial.println();
        Serial.println("ERROR: Failed to read DHT11!");

        return;
    }


    // Read CCS811
    if (!ccs.available())
    {
        Serial.println("CCS811 data not available.");

        return;
    }


    if (ccs.readData())
    {
        Serial.println("ERROR: CCS811 read error!");

        return;
    }


    int co2 = ccs.geteCO2();
    int tvoc = ccs.getTVOC();


    // Display sensor data
    Serial.println();
    Serial.println("------------------------------");

    Serial.print("Temperature : ");
    Serial.print(temperature);
    Serial.println(" °C");

    Serial.print("Humidity    : ");
    Serial.print(humidity);
    Serial.println(" %");

    Serial.print("eCO2        : ");
    Serial.print(co2);
    Serial.println(" ppm");

    Serial.print("TVOC        : ");
    Serial.print(tvoc);
    Serial.println(" ppb");

    Serial.println("------------------------------");


    // Send to backend
    sendSensorData(
        temperature,
        humidity,
        co2,
        tvoc
    );
}
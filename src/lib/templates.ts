import { Artifact } from '@/store/appStore';
export interface Blueprint {
  id: string;
  name: string;
  description: string;
  platform: 'Spigot' | 'Fabric';
  files: Omit<Artifact, 'id'>[];
}
export const PROJECT_BLUEPRINTS: Record<string, Blueprint> = {
  'spigot-plugin': {
    id: 'spigot-plugin',
    name: 'Spigot Plugin',
    description: 'Standard Bukkit/Spigot/Paper boilerplate with Maven.',
    platform: 'Spigot',
    files: [
      {
        fileName: 'pom.xml',
        language: 'xml',
        content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.lumina.plugin</groupId>
    <artifactId>LuminaPlugin</artifactId>
    <version>1.0-SNAPSHOT</version>
    <properties>
        <maven.compiler.source>17</maven.compiler.source>
        <maven.compiler.target>17</maven.compiler.target>
    </properties>
    <repositories>
        <repository>
            <id>spigot-repo</id>
            <url>https://hub.spigotmc.org/nexus/content/repositories/snapshots/</url>
        </repository>
    </repositories>
    <dependencies>
        <dependency>
            <groupId>org.spigotmc</groupId>
            <artifactId>spigot-api</artifactId>
            <version>1.20.1-R0.1-SNAPSHOT</version>
            <scope>provided</scope>
        </dependency>
    </dependencies>
</project>`
      },
      {
        fileName: 'plugin.yml',
        language: 'yml',
        content: `name: LuminaPlugin
version: 1.0
main: com.lumina.plugin.Main
api-version: 1.20
commands:
  lumina:
    description: Base Lumina command`
      },
      {
        fileName: 'Main.java',
        language: 'java',
        content: `package com.lumina.plugin;
import org.bukkit.plugin.java.JavaPlugin;
public class Main extends JavaPlugin {
    @Override
    public void onEnable() {
        getLogger().info("Lumina Plugin has been enabled!");
    }
    @Override
    public void onDisable() {
        getLogger().info("Lumina Plugin has been disabled.");
    }
}`
      }
    ]
  },
  'fabric-mod': {
    id: 'fabric-mod',
    name: 'Fabric Mod',
    description: 'Lightweight Fabric mod structure with Gradle.',
    platform: 'Fabric',
    files: [
      {
        fileName: 'fabric.mod.json',
        language: 'json',
        content: `{
  "schemaVersion": 1,
  "id": "lumina-mod",
  "version": "1.0.0",
  "name": "Lumina Mod",
  "description": "Built with Lumina MC",
  "authors": ["Lumina Dev"],
  "contact": {},
  "license": "MIT",
  "environment": "*",
  "entrypoints": {
    "main": ["com.lumina.mod.LuminaMod"]
  },
  "depends": {
    "fabricloader": ">=0.14.22",
    "minecraft": "~1.20.1",
    "java": ">=17"
  }
}`
      },
      {
        fileName: 'LuminaMod.java',
        language: 'java',
        content: `package com.lumina.mod;
import net.fabricmc.api.ModInitializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
public class LuminaMod implements ModInitializer {
    public static final Logger LOGGER = LoggerFactory.getLogger("lumina-mod");
    @Override
    public void onInitialize() {
        LOGGER.info("Lumina Mod Initialized!");
    }
}`
      },
      {
        fileName: 'build.gradle',
        language: 'groovy',
        content: `plugins {
    id 'fabric-loom' version '1.2-SNAPSHOT'
}
version = '1.0.0'
group = 'com.lumina.mod'
repositories {
    mavenCentral()
}
dependencies {
    minecraft "com.mojang:minecraft:1.20.1"
    mappings "net.fabricmc:yarn:1.20.1+build.10:v2"
    modImplementation "net.fabricmc:fabric-loader:0.14.22"
}`
      }
    ]
  }
};
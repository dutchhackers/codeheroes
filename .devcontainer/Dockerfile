# Pinned to trixie: it ships the Java 25 package installed below
FROM mcr.microsoft.com/devcontainers/javascript-node:24-trixie

# Install Java 25 (minimum version for the emulators in firebase-tools 16)
RUN apt-get update && apt-get install -y openjdk-25-jre-headless \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Install Firebase CLI globally
RUN npm install -g firebase-tools@^16.0.1

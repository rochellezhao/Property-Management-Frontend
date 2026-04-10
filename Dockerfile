# Use the official Node.js image as the base
# Using a specific version for consistency
FROM node:22-slim

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json
# We copy these first to leverage Docker's cache for dependencies
COPY package*.json ./

# Install all dependencies (including devDependencies for the build step)
RUN npm install

# Copy the rest of the application code
COPY . .

# Build the React application for production
# This generates the 'dist' folder
RUN npm run build

# Expose the port that Cloud Run will use (default is 8080, but we'll use 3000 to match our server)
# Cloud Run will automatically map the PORT environment variable to this
EXPOSE 3000

# Set environment to production
ENV NODE_ENV=production

# Start the Node server to serve the static files
CMD ["npm", "start"]

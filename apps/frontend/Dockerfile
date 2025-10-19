FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY apps/frontend/package*.json ./
COPY package*.json ../

# Install dependencies
RUN npm install

# Copy source code
COPY apps/frontend/ .

EXPOSE 3001

CMD ["npm", "run", "dev"]
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY src ./src
COPY cert ./cert

EXPOSE 3000

CMD ["node", "src/app.js"]

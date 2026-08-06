# ---------- Frontend Dockerfile (build + nginx) ----------
FROM node:20-alpine AS build

WORKDIR /app

# کپی و نصب وابستگی‌ها
COPY package.json package-lock.json* ./
RUN npm ci || npm install

# کپی سورس و build
COPY . .
RUN npm run build

# ---------- مرحله nginx ----------
FROM nginx:alpine

# کپی فایل‌های build شده
COPY --from=build /app/dist /usr/share/nginx/html

# کپی کانفیگ nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

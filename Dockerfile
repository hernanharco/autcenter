FROM node:20-alpine AS builder

# Establecer pnpm como gestor de paquetes por defecto
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# 1. Crear el directorio de la aplicación y establecerlo como working directory
WORKDIR /app

# 2. Caching de dependencias (fetch) para optimizar el build
COPY package.json pnpm-lock.yaml ./
RUN pnpm fetch

# 3. Instalar dependencias 
RUN pnpm install --frozen-lockfile

# 4. Copiar el resto de los archivos fuente (incluyendo el .env.local ahora)
COPY . .

# Next.js requiere la compilación para producción
# El cat confirmará si el archivo .env.local está presente
RUN echo "--- DIAGNÓSTICO DE ARCHIVO DE ENTORNO ---" && \
    cat .env.local && \
    echo "----------------------------------------" && \
    pnpm run build

# 5. Configurar el entorno de producción para el inicio
ENV NODE_ENV production

# === ETAPA 2: RUNNER (Imagen final de producción) ===
FROM node:20-alpine AS runner

# 1. Crear usuario no-root por seguridad
RUN addgroup --gid 1001 nodejs
RUN adduser --uid 1001 nextjs --ingroup nodejs
USER nextjs

# 2. Establecer el directorio de trabajo
WORKDIR /app

# 3. Copiar solo lo esencial desde la etapa 'builder'
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static /app/.next/static
COPY --from=builder /app/public /app/public
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules

# Exponer el puerto de Next.js
EXPOSE 3000

# Comando de inicio
CMD ["node", "server.js"]
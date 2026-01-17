# Altairis Backoffice (Prueba técnica)

Este proyecto es un **MVP de backoffice** para la gestión de hoteles, pensado como una prueba técnica y como pieza de portfolio. La aplicación permite administrar de forma sencilla los elementos principales de un sistema hotelero: **hoteles**, **tipos de habitación**, **inventario/disponibilidad** y **reservas**.

## ¿En qué consiste?

El objetivo es ofrecer una interfaz simple y clara para:
- **Crear y listar hoteles**, con **búsqueda por coincidencia parcial** (ej. buscar “hotel” devuelve “Hotel A”, “Hotel B”, etc.) y **paginación** para simular un volumen elevado.
- **Gestionar tipos de habitación**, asociándolos a un hotel (ej. Individual, Doble, Suite).
- **Gestionar inventario/disponibilidad** por **tipo de habitación y rango de fechas**, permitiendo:
  - consultar la disponibilidad entre fechas,
  - marcar un rango como disponible/no disponible,
  - hacer toggle por día.
- **Crear y listar reservas**, seleccionando hotel, tipo de habitación y fechas.

## Tech stack

- **Backend:** ASP.NET Core Web API (C#)
- **Frontend:** Next.js (React + TypeScript)
- **Ejecución:** Docker + Docker Compose

## Arranque con Docker

Requisitos:
- Docker + Docker Compose

### Levantar todo
Desde la raíz del repositorio:

```bash
docker compose up --build

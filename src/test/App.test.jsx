import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App.jsx';
import { http, HttpResponse } from 'msw';
import userEvent from '@testing-library/user-event';
import { server } from '../mocks/server';
import { getApiUrl } from '../utils';

describe("Examen 2do parcial ***pruebas con Vitest***", () => {

    it("Renderiza las 3 notas iniciales que regresa el mock", async () => {
        render(<App />);
        expect(await screen.findByText("Comprar café")).toBeInTheDocument();
        expect(await screen.findByText("Estudiar para el examen de React")).toBeInTheDocument();
        expect(await screen.findByText("Aprender MSW")).toBeInTheDocument();
    });

    it("Renderiza el texto 'Organiza tus Notas !'", () => {
        render(<App />);
        expect(screen.getByText("Organiza tus Notas !")).toBeInTheDocument();
    });

    it("Los títulos 'Estudiar para el examen de React' y 'Aprender MSW' deben aparecer", async () => {
        render(<App />);
        expect(await screen.findByText("Estudiar para el examen de React")).toBeInTheDocument();
        expect(await screen.findByText("Aprender MSW")).toBeInTheDocument();
    });

    it("Agrega una nueva nota llamada 'ideas' y verifica que se haya agregado", async () => {
        render(<App />);
        const input = screen.getByPlaceholderText("¿Qué quieres anotar hoy?");
        const boton = screen.getByRole("button", { name: /agregar nota/i });
        await userEvent.type(input, "ideas");
        await userEvent.click(boton);
        expect(await screen.findByText("ideas")).toBeInTheDocument();
    });

    it("Muestra un mensaje de error si el servidor responde 500", async () => {
        server.use(
            http.get(getApiUrl("posts"), () => {
                return new HttpResponse(null, { status: 500 });
            })
        );
        render(<App />);
        expect(await screen.findByText("Error al obtener las notas")).toBeInTheDocument();
    });

    it("Muestra 'No se encontraron notas' si el servidor regresa un arreglo vacío", async () => {
        server.use(
            http.get(getApiUrl("posts"), () => {
                return HttpResponse.json([]);
            })
        );
        render(<App />);
        expect(await screen.findByText("No se encontraron notas")).toBeInTheDocument();
    });


});
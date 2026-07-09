import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react"; 
import userEvent from "@testing-library/user-event";
import App from "../App";
import { server } from "../mocks/server.js";
import { http, HttpResponse } from "msw";
import { getApiUrl } from "../utils";

describe("App test", () => {
    
    it("Debería renderizar las 3 notas iniciales que regresa el mock", async () => {
        render(<App />);
        const notas = await screen.findAllByRole('listitem');
        expect(notas).toHaveLength(3);
    });

    it("Debería mostrar el texto 'Organiza tus Notas !'", async () => {
        render(<App />);
        const titulo = await screen.findByRole('heading', { name: /Organiza tus Notas !/i });
        expect(titulo).toBeInTheDocument();
    });

    it("Debería mostrar los títulos 'Estudiar para el examen de React' y 'Aprender MSW'", async () => {
        render(<App />);
        const tituloReact = await screen.findByText(/Estudiar para el examen de React/i);
        const tituloMSW = screen.getByText(/Aprender MSW/i);
        expect(tituloReact).toBeInTheDocument();
        expect(tituloMSW).toBeInTheDocument();
    });

    it("Debería agregar una nueva nota llamada 'ideas'", async () => {
        render(<App />);
        
        const user = userEvent.setup();

        const input = screen.getByPlaceholderText(/¿Qué quieres anotar hoy?/i);
        const boton = screen.getByRole('button',{name: /Agregar Nota/i})

        await user.type(input, 'ideas');

        await user.click(boton)

        const nuevaNota = await screen.findByText('ideas');
        expect(nuevaNota).toBeInTheDocument();
    });

    it("Debería mostrar error cuando el servidor responde 500", async () => {
        server.use(
            http.get(getApiUrl("posts"), () => {
                return new HttpResponse(null, { status: 500 })
            })
        );
        
        render(<App />);
        
        const error = await screen.findByText(/Error al obtener las notas/i);
        expect(error).toBeInTheDocument();
    });

    it("Debería mostrar 'No se encontraron notas' cuando el servidor regresa un arreglo vacío", async () => {
        server.use(
            http.get(getApiUrl("posts"), () => {
                return HttpResponse.json([])
            })
        );
        
        render(<App />);
        
        const mensaje = await screen.findByText(/No se encontraron notas/i);
        expect(mensaje).toBeInTheDocument();
    });
});

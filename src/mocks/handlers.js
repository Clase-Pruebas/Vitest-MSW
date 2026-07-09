import { http, HttpResponse } from 'msw'

export const handlers = [
    http.get("https://jsonplaceholder.typicode.com/posts", () => {
        return HttpResponse.json([
            {
                userId: 1,
                id: 1,
                title: "Comprar café",
                body: "necesitamos más café para la oficina",
            },
            {
                userId: 1,
                id: 2,
                title: "Estudiar para el examen de React",
                body: "repasar hooks, props y estado",
            },
            {
                userId: 1,
                id: 3,
                title: "Aprender MSW",
                body: "practicar mocking de peticiones con vitest",
            },
        ]);
    }),
    http.post("https://jsonplaceholder.typicode.com/posts", async ({ request }) => {
        const body = await request.json();
        const notaNueva = {
            id: 4,
            ...body
        }
        return HttpResponse.json(notaNueva, { status: 201 });
    })
]

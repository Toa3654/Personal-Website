const BASE_URL =
    "http://localhost:8080/personalwebsite/payments";

export async function createPayment(
    sourceId: string,
    amount: number
) {
    const response = await fetch(`${BASE_URL}/create`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
            sourceId,
            amount: String(amount),
        }),
    });

    if (!response.ok) {
        throw new Error(await response.text());
    }

    return response.text();
}
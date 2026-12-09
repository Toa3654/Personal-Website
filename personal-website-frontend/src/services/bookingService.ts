export interface NewBooking {
    userid?: string;
    service: string;
    date: string;
    time: string;
    name: string;
    email: string;
    phone: string;
    additionalinfo: string;
}

export async function addBooking(booking: NewBooking) {

    console.log("Submitting booking:", booking);

    const response = await fetch(
        "http://localhost:8080/personalwebsite/bookings/add",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
            },

            credentials: "include",

            body: JSON.stringify(booking),
        }
    );

    if (!response.ok) {
        const message = await response.text();

        console.error("Booking status:", response.status);
        console.error("Booking error:", message);

        throw new Error(
            message || "Unable to create booking."
        );
    }

    return response.json();
}

export interface Booking {
    id: string;
    userid: string;
    service: string;
    name: string;
    date: string;
    time: string;
    email: string;
    phone: string;
    additionalinfo: string;
}

export async function getMyBookings(): Promise<Booking[]> {

    const response = await fetch(
        "http://localhost:8080/personalwebsite/bookings/mybookings",
        {
            method: "GET",
            credentials: "include",
        }
    );

    if (!response.ok) {
        throw new Error("Unable to retrieve your bookings.");
    }

    return response.json();
}
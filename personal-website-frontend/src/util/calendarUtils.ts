import type {
    AdminBooking
} from "../services/adminservice";


export function getBookingCount(
    day: number,
    currentDate: Date,
    calendarBookings: AdminBooking[]
) {

    return calendarBookings.filter(
        booking => {

            const bookingDate =
                new Date(
                    `${booking.date}T00:00:00`
                );

            return (
                bookingDate.getDate() === day &&
                bookingDate.getMonth() ===
                    currentDate.getMonth() &&
                bookingDate.getFullYear() ===
                    currentDate.getFullYear()
            );
        }
    ).length;
}


export function formatDate(
    year: number,
    month: number,
    day: number
) {

    const monthString =
        String(
            month + 1
        ).padStart(
            2,
            "0"
        );

    const dayString =
        String(
            day
        ).padStart(
            2,
            "0"
        );

    return `${year}-${monthString}-${dayString}`;
}
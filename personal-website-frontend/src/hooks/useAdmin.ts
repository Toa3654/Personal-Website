import { useState } from "react";

// Backend API methods and data interfaces.
import {
    getAllUsers,
    getAllContacts,
    getAllBookings,
    getBookingsByService,
    getBookingsByMonth,
    getBookingsByDay,
    getTotalUsers,
    getTotalBookings,
    getTotalRevenue,
    getTotalContacts,
    deleteContact,
    deleteBooking,
    deleteUser,
    type AdminUser,
    type AdminContact,
    type AdminBooking,
} from "../services/adminservice";

// Defines the available views within the admin dashboard.
export type AdminView =
    | "totals"
    | "users"
    | "contacts"
    | "bookings"
    | "calendar";

// Custom hook that manages admin state and dashboard functionality.
export function useAdmin() {

    // ACTIVE VIEW
    // Determines which section of the admin dashboard is displayed.
    const [activeView, setActiveView] = useState<AdminView>("totals");

    // ADMIN DATA
    // Stores records retrieved from the backend.
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [contacts, setContacts] = useState<AdminContact[]>([]);
    const [bookings, setBookings] = useState<AdminBooking[]>([]);
    const [calendarBookings, setCalendarBookings] = useState<AdminBooking[]>([]);

    // DASHBOARD TOTALS
    // Stores the calculated totals returned by the backend.
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [totalUsers, setTotalUsers] = useState(0);
    const [totalBookings, setTotalBookings] = useState(0);
    const [totalContacts, setTotalContacts] = useState(0);

    // BOOKING AND CALENDAR FILTERS
    // Tracks the selected service, booking date, and calendar month.
    const [selectedService, setSelectedService] = useState("ALL");
    const [selectedDate, setSelectedDate] = useState("");
    const [currentDate, setCurrentDate] = useState(new Date());

    // ERROR AND LOADING STATE
    // Tracks backend errors and pending requests.
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // LOAD TOTALS
    // Retrieves user, booking, contact, and revenue totals.
    // Promise.all allows all four requests to run simultaneously.
    async function loadTotals() {
        setLoading(true);
        setError("");
        setActiveView("totals");

        try {
            const [
                usersTotal,
                bookingsTotal,
                contactsTotal,
                revenueTotal,
            ] = await Promise.all([
                getTotalUsers(),
                getTotalBookings(),
                getTotalContacts(),
                getTotalRevenue(),
            ]);

            setTotalUsers(usersTotal);
            setTotalBookings(bookingsTotal);
            setTotalContacts(contactsTotal);
            setTotalRevenue(revenueTotal);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Unable to load totals.");
            }
        } finally {
            setLoading(false);
        }
    }

    // LOAD USERS
    // Retrieves all registered users and opens the users view.
    async function loadUsers() {
        setLoading(true);
        setError("");
        setActiveView("users");

        try {
            const data = await getAllUsers();
            setUsers(data);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Unable to load users.");
            }
        } finally {
            setLoading(false);
        }
    }

    // LOAD CONTACTS
    // Retrieves all contact submissions and opens the contacts view.
    async function loadContacts() {
        setLoading(true);
        setError("");
        setActiveView("contacts");

        try {
            const data = await getAllContacts();
            setContacts(data);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Unable to load contacts.");
            }
        } finally {
            setLoading(false);
        }
    }

    // LOAD BOOKINGS
    // Retrieves all bookings or filters bookings by a selected service.
    async function loadBookings(service: string) {
        setLoading(true);
        setError("");
        setActiveView("bookings");
        setSelectedService(service);
        setSelectedDate("");

        try {
            if (service === "ALL") {
                const data = await getAllBookings();
                setBookings(data);
            } else {
                const data = await getBookingsByService(service);
                setBookings(data);
            }
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Unable to load bookings.");
            }
        } finally {
            setLoading(false);
        }
    }

    // LOAD CALENDAR
    // Retrieves bookings for the currently selected calendar month.
    async function loadCalendar(date: Date = currentDate) {
        setLoading(true);
        setError("");
        setActiveView("calendar");

        try {
            const month = date.getMonth() + 1;
            const data = await getBookingsByMonth(month);

            setCalendarBookings(data);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Unable to load calendar.");
            }
        } finally {
            setLoading(false);
        }
    }

    // LOAD BOOKINGS FOR DAY
    // Retrieves bookings for a specific date selected on the calendar.
    async function loadBookingsForDay(date: string) {
        setLoading(true);
        setError("");
        setSelectedDate(date);
        setActiveView("bookings");

        try {
            const data = await getBookingsByDay(date);
            setBookings(data);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Unable to load bookings for this day.");
            }
        } finally {
            setLoading(false);
        }
    }

    // DELETE CONTACT
    // Confirms deletion, removes the contact from the backend,
    // and updates the displayed contacts and total count.
    async function handleDeleteContact(id: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this contact?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await deleteContact(id);

            setContacts(current =>
                current.filter(contact => contact.id !== id)
            );

            setTotalContacts(current =>
                Math.max(current - 1, 0)
            );
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Unable to delete contact.");
            }
        }
    }

    // DELETE BOOKING
    // Removes a booking from the backend, booking list,
    // and calendar while updating the total booking count.
    async function handleDeleteBooking(id: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this booking?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await deleteBooking(id);

            setBookings(current =>
                current.filter(booking => booking.id !== id)
            );

            setCalendarBookings(current =>
                current.filter(booking => booking.id !== id)
            );

            setTotalBookings(current =>
                Math.max(current - 1, 0)
            );
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Unable to delete booking.");
            }
        }
    }

    // DELETE USER
    // Removes a user from the backend and updates
    // the displayed user list and total user count.
    async function handleDeleteUser(id: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this user?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await deleteUser(id);

            setUsers(current =>
                current.filter(adminUser => adminUser.id !== id)
            );

            setTotalUsers(current =>
                Math.max(current - 1, 0)
            );
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Unable to delete user.");
            }
        }
    }

    // PREVIOUS MONTH
    // Moves the calendar backward one month and loads its bookings.
    async function previousMonth() {
        const newDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - 1,
            1
        );

        setCurrentDate(newDate);
        await loadCalendar(newDate);
    }

    // NEXT MONTH
    // Moves the calendar forward one month and loads its bookings.
    async function nextMonth() {
        const newDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() + 1,
            1
        );

        setCurrentDate(newDate);
        await loadCalendar(newDate);
    }

    // EXPORT HOOK VALUES
    // Makes the state variables and functions available to Admin.tsx.
    return {
        // Active dashboard view
        activeView,

        // Admin records
        users,
        contacts,
        bookings,
        calendarBookings,

        // Dashboard totals
        totalUsers,
        totalBookings,
        totalContacts,
        totalRevenue,

        // Booking and calendar filters
        selectedService,
        selectedDate,
        currentDate,

        // Request status
        error,
        loading,

        // Data loading functions
        loadTotals,
        loadUsers,
        loadContacts,
        loadBookings,
        loadCalendar,
        loadBookingsForDay,

        // Delete functions
        handleDeleteContact,
        handleDeleteBooking,
        handleDeleteUser,

        // Calendar navigation
        previousMonth,
        nextMonth,
    };
}
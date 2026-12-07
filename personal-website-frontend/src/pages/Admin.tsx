import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAdmin } from "../hooks/useAdmin";
import {
    getBookingCount,
    formatDate,
} from "../util/calendarUtils";
import "../styles/Admin.css";

// USER INTERFACE
// Represents the logged-in user passed into the Admin page.
interface User {
    id: string;
    firstname: string;
    lastname: string;
    email: string;
    phone: string;
    role: "USER" | "ADMIN";
}

// ADMIN PROPS
// Allows the Admin page to receive the currently logged-in user.
interface AdminProps {
    user: User | null;
}

function Admin({ user }: AdminProps) {

    // ADMIN HOOK
    // Contains the admin state, backend loading functions,
    // delete handlers, totals, calendar data, and selected views.
    const {
        activeView,

        users,
        contacts,
        bookings,
        calendarBookings,

        totalUsers,
        totalBookings,
        totalContacts,
        totalRevenue,

        selectedService,
        selectedDate,
        currentDate,

        error,
        loading,

        loadTotals,
        loadUsers,
        loadContacts,
        loadBookings,
        loadCalendar,
        loadBookingsForDay,

        handleDeleteContact,
        handleDeleteBooking,
        handleDeleteUser,

        previousMonth,
        nextMonth,
    } = useAdmin();

    // SERVICE LIST
    // Used for the Booking dropdown menu and displaying
    // the currently selected service name.
    const services = [
        {
            name: "All Bookings",
            value: "ALL",
        },
        {
            name: "Recovery Booking",
            value: "RECOVERY_BOOKING",
        },
        {
            name: "Recovery Found",
            value: "RECOVERY_FOUND",
        },
        {
            name: "Drone Learning",
            value: "DRONE_LEARNING",
        },
        {
            name: "Real Estate Photography",
            value: "REAL_ESTATE_PHOTOGRAPHY",
        },
        {
            name: "Website Building",
            value: "WEBSITE_BUILDING",
        },
    ];

    // LOAD ADMIN TOTALS
    // When an admin first opens the page,
    // load the totals dashboard automatically.
    useEffect(() => {
        if (!user || user.role !== "ADMIN") {
            return;
        }

        loadTotals();
    }, [user]);

    // RENDER CALENDAR
    // Builds the calendar days for the selected month.
    // Booking counts appear as buttons on days that contain bookings.
    function renderCalendar() {

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        // Determines which weekday the month begins on.
        const firstDay = new Date(
            year,
            month,
            1
        ).getDay();

        // Determines the total number of days in the month.
        const daysInMonth = new Date(
            year,
            month + 1,
            0
        ).getDate();

        const calendarDays = [];

        // Adds empty calendar boxes before the first day of the month.
        for (let i = 0; i < firstDay; i++) {
            calendarDays.push(
                <div
                    key={`blank-${i}`}
                    className="calendar-day blank"
                />
            );
        }

        // Creates each numbered day in the calendar.
        for (let day = 1; day <= daysInMonth; day++) {

            const count = getBookingCount(
                day,
                currentDate,
                calendarBookings
            );

            const dateString = formatDate(
                year,
                month,
                day
            );

            calendarDays.push(
                <div
                    key={day}
                    className="calendar-day"
                >
                    <span className="calendar-date">
                        {day}
                    </span>

                    {/* Only show a booking button if bookings exist that day. */}
                    {count > 0 && (
                        <button
                            type="button"
                            className="calendar-booking-count"
                            onClick={() =>
                                loadBookingsForDay(
                                    dateString
                                )
                            }
                        >
                            {count}
                        </button>
                    )}
                </div>
            );
        }
        return calendarDays;
    }

    // LOGIN PROTECTION
    // Redirect users who are not logged in.
    if (!user) {
        return <Navigate to="/login" />;
    }

    // ADMIN PROTECTION
    // Redirect normal users away from the admin page.
    if (user.role !== "ADMIN") {
        return <Navigate to="/" />;
    }


    return (
        <main className="admin-page">

            <section className="admin-dashboard">

                {/* =========================
                    ADMIN NAVIGATION MENU
                    ========================= */}

                <div className="admin-menu">

                    <button
                        type="button"
                        onClick={loadTotals}
                    >
                        Totals
                    </button>

                    <button
                        type="button"
                        onClick={loadUsers}
                    >
                        User
                    </button>

                    <button
                        type="button"
                        onClick={loadContacts}
                    >
                        Contact
                    </button>

                    {/* BOOKING DROPDOWN
                        Allows the admin to view all bookings
                        or filter bookings by service. */}

                    <div className="admin-booking-dropdown">

                        <button
                            type="button"
                            className="admin-booking-button"
                        >
                            Booking
                        </button>

                        <div className="admin-booking-menu">

                            {services.map(service => (
                                <button
                                    type="button"
                                    key={service.value}
                                    onClick={() =>
                                        loadBookings(
                                            service.value
                                        )
                                    }
                                >
                                    {service.name}
                                </button>
                            ))}

                        </div>
                    </div>

                    {/* CALENDAR BUTTON
                        Opens the booking calendar view. */}

                    <button
                        type="button"
                        onClick={() =>
                            loadCalendar()
                        }
                    >
                        Calendar
                    </button>

                </div>

                {/* =========================
                    MAIN ADMIN CONTENT
                    ========================= */}

                <div className="admin-content">

                    {/* ERROR MESSAGE
                        Displays backend or loading errors. */}

                    {error && (
                        <p className="admin-error">
                            {error}
                        </p>
                    )}

                    {/* LOADING MESSAGE
                        Displays while backend data is loading. */}

                    {loading && (
                        <p>
                            Loading...
                        </p>
                    )}

    {/* =========================
        TOTALS VIEW
        =========================
        Displays total users, bookings, and contacts.
    */}

                    {!loading &&
                        activeView === "totals" && (

                        <div className="admin-totals">

                            <h2>
                                Totals
                            </h2>

                            <div>
                                <h3>
                                    Users
                                </h3>

                                <p>
                                    {totalUsers}
                                </p>
                            </div>

                            <div>
                                <h3>
                                    Bookings
                                </h3>

                                <p>
                                    {totalBookings}
                                </p>
                            </div>

                            <div>
                                <h3>
                                    Contacts
                                </h3>

                                <p>
                                    {totalContacts}
                                </p>
                            </div>

                            {/* TOTAL REVENUE
                                Displays the total booking revenue
                                calculated by the backend. */}

                            <div
                                className="admin-revenue"
                                style={{ flexBasis: "100%" }}
                            >
                                <h3>
                                    Revenue
                                </h3>

                                <p>
                                    ${totalRevenue.toFixed(2)}
                                </p>
                            </div>
                        </div>
                    )}

    {/* =========================
        USERS VIEW
        =========================
        Displays all registered users. The logged-in admin cannot delete their own account.
    */}

                    {!loading &&
                        activeView === "users" && (

                        <div className="admin-users">

                            <h2>
                                Users
                            </h2>

                            {users.length === 0 ? (

                                <p>
                                    No users found.
                                </p>

                            ) : (
                                users.map(adminUser => (

                                    <div
                                        className="admin-item"
                                        key={adminUser.id}
                                    >
                                        <h3>
                                            {adminUser.firstname}{" "}
                                            {adminUser.lastname}
                                        </h3>

                                        <p>
                                            Email:{" "}
                                            {adminUser.email}
                                        </p>

                                        <p>
                                            Phone:{" "}
                                            {adminUser.phone}
                                        </p>

                                        <p>
                                            Role:{" "}
                                            {adminUser.role}
                                        </p>

                                        {/* Prevent the current admin
                                            from deleting their own account. */}

                                        {adminUser.id !== user.id && (
                                            <button
                                                type="button"
                                                className="admin-delete-button"
                                                onClick={() =>
                                                    handleDeleteUser(
                                                        adminUser.id
                                                    )
                                                }
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}

    {/* =========================
        CONTACTS VIEW
        =========================
        Displays contact form submissions from users.
    */}

                    {!loading &&
                        activeView === "contacts" && (

                        <div className="admin-contacts">

                            <h2>
                                Contacts
                            </h2>

                            {contacts.length === 0 ? (

                                <p>
                                    No contact submissions.
                                </p>

                            ) : (
                                contacts.map(contact => (

                                    <div
                                        className="admin-item"
                                        key={contact.id}
                                    >
                                        <h3>
                                            {contact.name}
                                        </h3>

                                        <p>
                                            Date:{" "}
                                            {contact.date}
                                        </p>

                                        <p>
                                            Email:{" "}
                                            {contact.email}
                                        </p>

                                        <p>
                                            Phone:{" "}
                                            {contact.phone}
                                        </p>

                                        <p>
                                            Message:
                                        </p>

                                        <p>
                                            {contact.message}
                                        </p>

                                        <button
                                            type="button"
                                            className="admin-delete-button"
                                            onClick={() =>
                                                handleDeleteContact(
                                                    contact.id
                                                )
                                            }
                                        >
                                            Delete
                                        </button>

                                    </div>
                                ))
                            )}
                        </div>
                    )}

    {/* =========================
        CALENDAR VIEW
        =========================
        Displays bookings by month. Booking totals appear on each calendar day.
    */}

                    {!loading &&
                        activeView === "calendar" && (

                        <div className="admin-calendar">

    {/* CALENDAR HEADER Allows navigation between months. */}

                            <div className="calendar-header">
                                <button
                                    type="button"
                                    onClick={previousMonth}
                                >
                                    Previous
                                </button>

                                <h2>
                                    {currentDate.toLocaleString(
                                        "default",
                                        {
                                            month: "long",
                                            year: "numeric",
                                        }
                                    )}
                                </h2>

                                <button
                                    type="button"
                                    onClick={nextMonth}
                                >
                                    Next
                                </button>
                            </div>

                            {/* WEEKDAY HEADER */}

                            <div className="calendar-weekdays">
                                <div>Sun</div>
                                <div>Mon</div>
                                <div>Tue</div>
                                <div>Wed</div>
                                <div>Thu</div>
                                <div>Fri</div>
                                <div>Sat</div>
                            </div>

                            {/* CALENDAR DAYS */}

                            <div className="calendar-grid">
                                {renderCalendar()}
                            </div>

                        </div>
                    )}

{/* =========================
       BOOKINGS VIEW
    =========================
    Displays all bookings, bookings by service, or bookings for a selected calendar day.
*/}

                    {!loading &&
                        activeView === "bookings" && (
                        <div className="admin-bookings">

    {/* BOOKING TITLE Shows either the selected date or selected service name. */}

                            <h2>
                                {selectedDate
                                    ? `Bookings for ${selectedDate}`
                                    : services.find(
                                        service =>
                                            service.value ===
                                            selectedService
                                    )?.name}
                            </h2>

    {/* BOOKING LIST */}

                            {bookings.length === 0 ? (

                                <p>
                                    No bookings found.
                                </p>
                            ) : (
                                bookings.map(booking => (

                                    <div
                                        className="admin-item"
                                        key={booking.id}
                                    >
                                        <h3>
                                            {booking.service}
                                        </h3>

                                        <p>
                                            Customer:{" "}
                                            {booking.name}
                                        </p>

                                        <p>
                                            Email:{" "}
                                            {booking.email}
                                        </p>

                                        <p>
                                            Phone:{" "}
                                            {booking.phone}
                                        </p>

                                        <p>
                                            Date:{" "}
                                            {booking.date}
                                        </p>

                                        <p>
                                            Time:{" "}
                                            {booking.time}
                                        </p>

                                        <p>
                                            Additional Information:{" "}
                                            {booking.additionalinfo}
                                        </p>

                                        {/* PAYMENT STATUS
                                            Only displays if the booking
                                            has a payment status value. */}

                                        {booking.paymentStatus && (
                                            <p>
                                                Payment Status:{" "}
                                                {booking.paymentStatus}
                                            </p>
                                        )}

                                        {/* DELETE BOOKING */}

                                        <button
                                            type="button"
                                            className="admin-delete-button"
                                            onClick={() =>
                                                handleDeleteBooking(
                                                    booking.id
                                                )
                                            }
                                        >
                                            Delete
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}

export default Admin;
import { Link, useLocation, Navigate } from "react-router-dom";
import "../styles/Booking.css";
import "../styles/Payment.css";
/**
 * Payment.tsx receives booking information from Booking.tsx
 * and displays a summary before the customer completes payment.
 *
 * The booking is not saved to the database until the backend
 * successfully processes and confirms the payment through Square.
 */

interface User {
    id: string;
    firstname: string;
    email: string;
    phone: string;
}

interface PaymentProps {
    user: User | null;
}

interface Booking {
    service: string;
    name: string;
    date: string;
    time: string;
    email: string;
    phone: string;
    additionalinfo: string;
}

function Payment({ user }: PaymentProps) {
    const location = useLocation();

    // Retrieves booking information passed from Booking.tsx.
    const booking = location.state?.booking as Booking | undefined;

    // Requires the customer to be logged in before payment.
    if (!user) {
        return (
            <main className="payment-page">

                <section className="payment-box">

                    <h1>Payment</h1>

                    <p>
                        Please log in before completing your payment.
                    </p>

                    <div className="booking-login-links">

                        <Link to="/login">
                            Login
                        </Link>

                        <Link to="/signup">
                            Create Account
                        </Link>

                    </div>

                </section>

            </main>
        );
    }

    // Redirects the customer if no booking information was provided.
    if (!booking) {
        return <Navigate to="/booking" replace />;
    }

    return (
        <main className="booking-page">

            <section className="booking-box">

                <h1>Payment</h1>

                {/* BOOKING SUMMARY
                    Displays the information submitted from Booking.tsx. */}

                <div className="payment-summary">

                    <h2>Booking Summary</h2>

                    <p>
                        <strong>Service: </strong>
                        {booking.service.replace(/_/g, " ")}
                    </p>

                    <p>
                        <strong>Name: </strong>
                        {booking.name}
                    </p>

                    <p>
                        <strong>Email: </strong>
                        {booking.email}
                    </p>

                    <p>
                        <strong>Phone: </strong>
                        {booking.phone}
                    </p>

                    <p>
                        <strong>Date: </strong>
                        {booking.date}
                    </p>

                    <p>
                        <strong>Time: </strong>
                        {booking.time}
                    </p>

                    <p>
                        <strong>Additional Information: </strong>
                        {booking.additionalinfo || "None"}
                    </p>

                </div>

                {/* PAYMENT SECTION
                    Square payment processing will be implemented here. */}

                <div className="payment-details">

                    <h2>Payment Details</h2>

                    <div id="card-container"></div>

                    <button type="button" disabled>
                        Complete Payment
                    </button>

                </div>

                {/* RETURN TO BOOKING */}

                <Link to="/booking">
                    Return to Booking
                </Link>

            </section>

        </main>
    );
}

export default Payment;
import { useEffect, useState, useRef } from "react";
import { Link, useLocation, Navigate } from "react-router-dom";
import { createPayment } from "../services/paymentservice";
import { addBooking } from "../services/bookingService";
import type { NewBooking } from "../services/bookingService";
import "../styles/Booking.css";
import "../styles/Payment.css";


/**
 * Payment.tsx receives booking information from Booking.tsx
 * and displays a summary before the customer completes payment.
 *
 * Square's Web Payments SDK generates the secure card form.
 * During Sandbox testing, the booking is saved after
 * the payment request succeeds.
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

function Payment({ user }: PaymentProps) {
    const location = useLocation();
    const [error, setError] = useState("");
    const cardRef = useRef<SquareCard | null>(null);
    const processingRef = useRef(false);
    const paymentSubmittedRef = useRef(false);

    const [cardReady, setCardReady] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [message, setMessage] = useState("");
    const [paymentSubmitted, setPaymentSubmitted] = useState(false);

    // Retrieves booking information passed from Booking.tsx.
    const booking = location.state?.booking as NewBooking | undefined;

    // SQUARE PAYMENT FORM
    // Initializes Square and attaches its secure card form
    // to the card-container element.
    useEffect(() => {
        if (!user || !booking || booking.userid !== user.id) {
            return;
        }

        let card: SquareCard | undefined;
        let cancelled = false;

        async function initializeSquare() {

            try {
                setError("");

                if (!window.Square) {
                    throw new Error("Square failed to load.");
                }

                const payments = window.Square.payments(
                    import.meta.env.VITE_SQUARE_APPLICATION_ID,
                    import.meta.env.VITE_SQUARE_LOCATION_ID
                );

                card = await payments.card();

                if (cancelled) {
                    await card.destroy();
                    return;
                }

                await card.attach("#card-container");

                if (cancelled) {
                    return;
                }

                cardRef.current = card;
                setCardReady(true);

            } catch (err) {
                if (!cancelled) {
                    if (err instanceof Error) {
                        setError(err.message);
                    } else {
                        setError("Unable to initialize Square.");
                    }
                }
            }
        }

        initializeSquare();

        // Cleans up the Square form when leaving the payment page.
        return () => {
            cancelled = true;

            cardRef.current = null;
            setCardReady(false);

            if (card) {
                void card.destroy();
            }
        };
    }, [user, booking]);


    // Processes the customer's payment through Square.
    async function handlePayment() {
        if (!cardRef.current || !booking || !user ||
            booking.userid !== user.id ||
            processingRef.current || paymentSubmittedRef.current ||
            message) {
            return;
        }

        processingRef.current = true;
        setProcessing(true);
        setError("");
        setMessage("");

        try {

            // Temporary $50.00 Sandbox test payment.
            const amount = 5000;

            // Converts the card information into a secure payment token.
            const result = await cardRef.current.tokenize({
                amount: "50.00",
                currencyCode: "USD",
                intent: "CHARGE",
                customerInitiated: true,
                sellerKeyedIn: false,
                billingContact: {
                    email: booking.email,
                    phone: booking.phone,
                    countryCode: "US",
                },
            });

            if (result.status !== "OK" || !result.token) {
                throw new Error(
                    result.errors?.[0]?.message ||
                    "Card validation failed."
                );
            }

            // Sends the payment token to the Spring Boot backend.
            paymentSubmittedRef.current = true;
            setPaymentSubmitted(true);

            await createPayment(result.token, amount);

            // Saves the booking information and user ID to MongoDB.
            await addBooking(booking);

            setMessage(
                "Sandbox payment accepted and booking saved successfully!"
            );

        } catch (error) {
            console.error(error);

            if (paymentSubmittedRef.current) {
                setError(
                    "Payment was submitted, but checkout could not be completed. " +
                    "Check your payment and booking records before trying again."
                );
            } else if (error instanceof Error) {
                setError(error.message);
            } else {
                setError("Payment failed.");
            }

        } finally {
            processingRef.current = false;
            setProcessing(false);
        }
    }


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

    // Redirects the customer if no booking information was provided
    // or the booking belongs to a different user.
    if (!booking || booking.userid !== user.id) {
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
                    Square generates its secure card form
                    inside the card-container element. */}

                <div className="payment-details">

                    <h2>Payment Details</h2>

                    <div id="card-container"></div>

                    <div className="payment-total">
                        <span>Total (Sandbox Test)</span>
                        <span>$50.00</span>
                    </div>

                    {error && (
                        <p className="payment-error">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className="payment-success">
                            {message}
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={handlePayment}
                        disabled={
                            !cardReady ||
                            processing ||
                            paymentSubmitted ||
                            !!message
                        }
                    >
                        {processing
                            ? "Processing Payment..."
                            : message
                                ? "Booking Complete"
                                : "Complete Payment"}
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
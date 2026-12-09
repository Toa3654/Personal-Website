import { useEffect, useState } from "react";
import { updateUser } from "../services/UpdateProfile";
import { getMyBookings } from "../services/bookingService";
import type { Booking } from "../services/bookingService";
import "../styles/Profile.css";

interface LoggedInUser {
    id: string;
    firstname: string;
    lastname: string;
    email: string;
    phone: string;
}

interface ProfileProps {
    user: LoggedInUser | null;
}

function Profile({ user }: ProfileProps) {

    // Determines which profile view is displayed.
    const [activeView, setActiveView] =
        useState<"profile" | "bookings">("profile");

    const [profile, setProfile] = useState<LoggedInUser | null>(null);

    const [editingName, setEditingName] = useState(false);
    const [editingEmail, setEditingEmail] = useState(false);
    const [editingPhone, setEditingPhone] = useState(false);

    const [firstname, setFirstname] = useState("");
    const [lastname, setLastname] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");

    const [message, setMessage] = useState("");
    const [profileError, setProfileError] = useState("");

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [bookingError, setBookingError] = useState("");
    const [loadingBookings, setLoadingBookings] = useState(true);
    const [bookingsOwnerId, setBookingsOwnerId] = useState("");

    const userId = user?.id;


    // LOAD PROFILE
    // Retrieves the currently logged-in user's profile information.
    useEffect(() => {

        let cancelled = false;

        setProfile(null);
        setProfileError("");
        setMessage("");

        async function getProfile() {
            if (!userId) {
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:8080/personalwebsite/users/${userId}`,
                    {
                        method: "GET",
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    throw new Error("Unable to load profile.");
                }

                const data: LoggedInUser = await response.json();

                if (!cancelled) {
                    setProfile(data);

                    setFirstname(data.firstname);
                    setLastname(data.lastname);
                    setEmail(data.email);
                    setPhone(data.phone);

                    setEditingName(false);
                    setEditingEmail(false);
                    setEditingPhone(false);
                }

            } catch (error) {
                console.error(error);

                if (!cancelled) {
                    setProfileError("Unable to load profile.");
                }
            }
        }

        getProfile();

        return () => {
            cancelled = true;
        };

    }, [userId]);


    // LOAD BOOKINGS
    // Retrieves bookings associated with the logged-in user
    // whenever the bookings view is opened.
    useEffect(() => {

        let cancelled = false;

        setBookings([]);
        setBookingError("");
        setBookingsOwnerId("");

        if (!userId || activeView !== "bookings") {
            setLoadingBookings(false);
            return;
        }

        const currentUserId = userId;

        async function loadBookings() {
            setLoadingBookings(true);

            try {
                const data = await getMyBookings();

                if (!cancelled) {
                    setBookings(data);
                    setBookingsOwnerId(currentUserId);
                }

            } catch (error) {
                console.error(error);

                if (!cancelled) {
                    setBookingError(
                        "Unable to load your bookings."
                    );
                }

            } finally {
                if (!cancelled) {
                    setLoadingBookings(false);
                }
            }
        }

        loadBookings();

        return () => {
            cancelled = true;
        };

    }, [userId, activeView]);


    // BOOKING SORTING
    // Converts the booking date and time into a timestamp.
    function getBookingTime(booking: Booking) {
        return new Date(
            `${booking.date}T${booking.time}`
        ).getTime();
    }

    const now = Date.now();

    // Upcoming bookings are sorted from closest to furthest away.
    const upcomingBookings = bookings
        .filter(booking => getBookingTime(booking) >= now)
        .sort(
            (a, b) => getBookingTime(a) - getBookingTime(b)
        );

    // Past bookings are sorted from newest to oldest.
    const pastBookings = bookings
        .filter(booking => getBookingTime(booking) < now)
        .sort(
            (a, b) => getBookingTime(b) - getBookingTime(a)
        );


    // Formats enum values into readable service names.
    function formatService(service: string) {
        return service
            .toLowerCase()
            .replace(/_/g, " ")
            .replace(/\b\w/g, letter => letter.toUpperCase());
    }


    // SAVE PROFILE
    async function saveProfile() {
        if (!profile || profile.id !== userId) {
            return;
        }

        try {
            const updatedUser = await updateUser(
                profile.id,
                {
                    firstname,
                    lastname,
                    email,
                    phone,
                }
            );

            setProfile(updatedUser);

            setEditingName(false);
            setEditingEmail(false);
            setEditingPhone(false);

            setMessage("Profile updated.");

        } catch (error) {
            console.error(error);

            setMessage("Unable to update profile.");
        }
    }


    // RENDER BOOKING
    // Displays each booking in a full-width row.
    function renderBooking(booking: Booking) {
        return (
            <div
                className="profile-booking-item"
                key={booking.id}
            >

                <h3>
                    {formatService(booking.service)}
                </h3>

                <p>
                    <strong>Booking ID: </strong>
                    {booking.id}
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
        );
    }


    // LOGIN PROTECTION
    if (!user) {
        return (
            <main className="profile-page">

                <section className="profile-dashboard">

                    <div className="profile-content">

                        <h1>Profile</h1>

                        <p>
                            Please log in to view your profile.
                        </p>

                    </div>

                </section>

            </main>
        );
    }


    return (
        <main className="profile-page">

            <section className="profile-dashboard">

                {/* =========================
                    PROFILE NAVIGATION MENU
                    ========================= */}

                <div className="profile-menu">

                    <button
                        type="button"
                        className={
                            activeView === "profile" ? "active" : ""
                        }
                        onClick={() => setActiveView("profile")}
                    >
                        Profile
                    </button>

                    <button
                        type="button"
                        className={
                            activeView === "bookings" ? "active" : ""
                        }
                        onClick={() => setActiveView("bookings")}
                    >
                        Bookings
                    </button>

                </div>


                {/* =========================
                    MAIN PROFILE CONTENT
                    ========================= */}

                <div className="profile-content">


                    {/* PROFILE VIEW */}

                    {activeView === "profile" && (

                        <div>

                            <h2>My Profile</h2>

                            {profileError && (
                                <p className="profile-error">
                                    {profileError}
                                </p>
                            )}

                            {!profileError &&
                                (!profile || profile.id !== user.id) && (
                                    <p>Loading profile...</p>
                                )}

                            {profile && profile.id === user.id && (

                                <div className="profile-info">


                                    {/* NAME */}

                                    <div className="profile-row">

                                        <div>
                                            <h3>Name</h3>

                                            {!editingName ? (
                                                <p>
                                                    {profile.firstname}{" "}
                                                    {profile.lastname}
                                                </p>
                                            ) : (
                                                <div className="profile-name-inputs">

                                                    <input
                                                        type="text"
                                                        value={firstname}
                                                        onChange={(event) =>
                                                            setFirstname(
                                                                event.target.value
                                                            )
                                                        }
                                                    />

                                                    <input
                                                        type="text"
                                                        value={lastname}
                                                        onChange={(event) =>
                                                            setLastname(
                                                                event.target.value
                                                            )
                                                        }
                                                    />

                                                </div>
                                            )}
                                        </div>

                                        {!editingName ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setEditingName(true)
                                                }
                                            >
                                                Change
                                            </button>
                                        ) : (
                                            <div className="profile-buttons">

                                                <button
                                                    type="button"
                                                    onClick={saveProfile}
                                                >
                                                    Enter
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setFirstname(
                                                            profile.firstname
                                                        );
                                                        setLastname(
                                                            profile.lastname
                                                        );
                                                        setEditingName(false);
                                                    }}
                                                >
                                                    Cancel
                                                </button>

                                            </div>
                                        )}

                                    </div>


                                    {/* EMAIL */}

                                    <div className="profile-row">

                                        <div>
                                            <h3>Email</h3>

                                            {!editingEmail ? (
                                                <p>{profile.email}</p>
                                            ) : (
                                                <input
                                                    type="email"
                                                    value={email}
                                                    onChange={(event) =>
                                                        setEmail(
                                                            event.target.value
                                                        )
                                                    }
                                                />
                                            )}
                                        </div>

                                        {!editingEmail ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setEditingEmail(true)
                                                }
                                            >
                                                Change
                                            </button>
                                        ) : (
                                            <div className="profile-buttons">

                                                <button
                                                    type="button"
                                                    onClick={saveProfile}
                                                >
                                                    Enter
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEmail(profile.email);
                                                        setEditingEmail(false);
                                                    }}
                                                >
                                                    Cancel
                                                </button>

                                            </div>
                                        )}

                                    </div>


                                    {/* PHONE */}

                                    <div className="profile-row">

                                        <div>
                                            <h3>Phone</h3>

                                            {!editingPhone ? (
                                                <p>{profile.phone}</p>
                                            ) : (
                                                <input
                                                    type="tel"
                                                    value={phone}
                                                    onChange={(event) =>
                                                        setPhone(
                                                            event.target.value
                                                        )
                                                    }
                                                />
                                            )}
                                        </div>

                                        {!editingPhone ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setEditingPhone(true)
                                                }
                                            >
                                                Change
                                            </button>
                                        ) : (
                                            <div className="profile-buttons">

                                                <button
                                                    type="button"
                                                    onClick={saveProfile}
                                                >
                                                    Enter
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setPhone(profile.phone);
                                                        setEditingPhone(false);
                                                    }}
                                                >
                                                    Cancel
                                                </button>

                                            </div>
                                        )}

                                    </div>

                                </div>
                            )}

                            {message && (
                                <p className="profile-message">
                                    {message}
                                </p>
                            )}

                        </div>
                    )}


                    {/* =========================
                        BOOKINGS VIEW
                        ========================= */}

                    {activeView === "bookings" && (

                        <div className="profile-bookings">

                            <h2>My Bookings</h2>

                            {loadingBookings && (
                                <p>Loading bookings...</p>
                            )}

                            {bookingError && (
                                <p className="profile-error">
                                    {bookingError}
                                </p>
                            )}

                            {!loadingBookings &&
                                !bookingError &&
                                bookingsOwnerId === user.id && (

                                <>

                                    {/* UPCOMING BOOKINGS */}

                                    <section className="profile-booking-section">

                                        <h3>Upcoming Bookings</h3>

                                        {upcomingBookings.length === 0 ? (
                                            <p>No upcoming bookings.</p>
                                        ) : (
                                            upcomingBookings.map(renderBooking)
                                        )}

                                    </section>


                                    {/* PAST BOOKINGS */}

                                    <section className="profile-booking-section">

                                        <h3>Past Bookings</h3>

                                        {pastBookings.length === 0 ? (
                                            <p>No past bookings.</p>
                                        ) : (
                                            pastBookings.map(renderBooking)
                                        )}

                                    </section>

                                </>

                            )}

                        </div>

                    )}

                </div>

            </section>

        </main>
    );
}

export default Profile;
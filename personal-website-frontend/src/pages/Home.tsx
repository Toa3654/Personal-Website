import { Link } from "react-router-dom";
import "../styles/Home.css";

function Home() {
    return (
        <main className="home-page">

            {/* HERO SECTION
                Introduces visitors to the website. */}
            <section className="home-hero">
                <div className="home-hero-content">
                    <h1>Cannon Rivera</h1>

                    <h2>Software Development & Drone Services</h2>

                    <p>
                        Providing practical technology solutions
                        from the ground to the sky.
                    </p>

                    <div className="home-hero-buttons">
                        <a href="#home-services" className="home-button">
                            Explore Services
                        </a>

                        <Link to="/about" className="home-outline-button">
                            About Me
                        </Link>
                    </div>
                </div>
            </section>

            {/* SERVICES SECTION
                Introduces each service and links to its individual page. */}
            <section className="home-services" id="home-services">
                <h2>My Services</h2>

                <p className="home-section-description">
                    Combining technology, creativity, and hands-on experience
                    to provide services that fit your needs.
                </p>

                <div className="home-services-grid">
                    <div className="home-service-card">
                        <h3>Hunting Recovery</h3>

                        <p>
                            Drone-assisted game recovery designed to help
                            hunters locate downed deer in difficult terrain
                            and areas of heavy cover.
                        </p>

                        <Link to="/hunting">
                            Learn More
                        </Link>
                    </div>

                    <div className="home-service-card">
                        <h3>Drone Learning</h3>

                        <p>
                            Personalized drone instruction to help beginners
                            understand their equipment, improve flight skills,
                            and become more confident pilots.
                        </p>

                        <Link to="/dronelearning">
                            Learn More
                        </Link>
                    </div>

                    <div className="home-service-card">
                        <h3>Real Estate Photography</h3>

                        <p>
                            Aerial photography designed to showcase homes,
                            farms, acreages, commercial properties, and land
                            from a unique perspective.
                        </p>

                        <Link to="/realestate">
                            Learn More
                        </Link>
                    </div>

                    <div className="home-service-card">
                        <h3>Website Building</h3>

                        <p>
                            Custom website development for individuals and
                            businesses looking to establish or improve
                            their online presence.
                        </p>

                        <Link to="/websitebuilding">
                            Learn More
                        </Link>
                    </div>
                </div>
            </section>

            {/* WHY WORK WITH ME
                Highlights professional qualifications and experience. */}
            <section className="home-qualifications">
                <h2>Why Work With Me?</h2>

                <p className="home-section-description">
                    I combine my background in software development with
                    my passion for drone technology to provide practical,
                    reliable, and personalized services.
                </p>

                <div className="home-qualifications-grid">
                    <div className="home-qualification-card">
                        <h3>FAA Part 107 Certified</h3>

                        <p>
                            Certified remote pilot with knowledge of
                            commercial drone operations and flight safety.
                        </p>
                    </div>

                    <div className="home-qualification-card">
                        <h3>Software Development</h3>

                        <p>
                            Educational background in software development,
                            web applications, and modern technology.
                        </p>
                    </div>

                    <div className="home-qualification-card">
                        <h3>Personalized Services</h3>

                        <p>
                            Services focused on understanding your needs
                            and finding solutions that work for you.
                        </p>
                    </div>
                </div>
            </section>

            {/* ABOUT SECTION
                Provides a short introduction without replacing the About page. */}
            <section className="home-about">
                <h2>A Little About Me</h2>

                <p>
                    My name is Cannon Rivera, and I have a passion for
                    software development, drones, agriculture, and technology.
                    I enjoy learning new skills and finding ways to apply
                    technology to real-world challenges.
                </p>

                <p>
                    Through my education, certifications, and hands-on
                    experience, I aim to provide useful services while
                    continuing to grow professionally and personally.
                </p>

                <Link to="/about" className="home-button">
                    More About Me
                </Link>
            </section>

            {/* BOOKING AND CONTACT SECTION
                Directs visitors to the booking page or contact footer. */}
            <section className="home-callout">
                <h2>Ready to Get Started?</h2>

                <p>
                    Whether you need drone services, want to learn something
                    new, or are looking to build a website, I would be happy
                    to discuss how I can help.
                </p>

                <div className="home-hero-buttons">
                    <Link to="/booking" className="home-button">
                        Book a Service
                    </Link>

                    <a href="#contact" className="home-outline-button">
                        Contact Me
                    </a>
                </div>
            </section>

        </main>
    );
}

export default Home;
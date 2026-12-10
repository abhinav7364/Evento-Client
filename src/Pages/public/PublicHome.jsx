import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Calendar, MapPin, Sparkles, Users } from 'lucide-react';
import NavBar from '../../components/NavBar';
import { apiRequest } from '../../services/api';
import './PublicHome.css';

export default function PublicHome() {
  const [fests, setFests] = useState([]);
  const [events, setEvents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [festsRes, eventsRes, collegesRes] = await Promise.all([
          apiRequest('/fests'),
          apiRequest('/events'),
          apiRequest('/colleges'),
        ]);

        setFests((festsRes.data || []).slice(0, 4));
        setEvents((eventsRes.events || []).slice(0, 6));
        setColleges((collegesRes.data || []).slice(0, 6));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div className='home-page'>
      <NavBar />

      {/* Hero Section */}
      <section className='home-hero'>
        <div className='home-hero-inner'>
          <span className='home-badge'>
            <Sparkles size={16} />
            College Event &amp; Fest Discovery
          </span>
          <h1>Discover &amp; Register for Campus Events Across Colleges</h1>
          <p>
            Explore verified college fests, hackathons, cultural competitions, and workshops.
            Register solo or with your team in minutes.
          </p>
          <div className='home-actions'>
            <Link to='/explore' className='btn-primary'>
              Explore Events <ArrowRight size={16} />
            </Link>
            <Link to='/register' className='btn-secondary'>
              Student Sign Up
            </Link>
            <Link to='/register-college' className='btn-secondary'>
              Register Your College
            </Link>
          </div>
        </div>
      </section>

      <main className='home-container'>
        {loading && <p className='home-status'>Loading fests and events...</p>}
        {error && <p className='home-status error'>{error}</p>}

        {/* Upcoming Fests */}
        <section className='home-section'>
          <div className='home-section-header'>
            <div>
              <h2>Upcoming Fests</h2>
              <p>Flagship multi-event fests hosted by verified colleges.</p>
            </div>
          </div>

          {!loading && fests.length === 0 ? (
            <p className='home-status'>No published fests available right now.</p>
          ) : (
            <div className='card-grid'>
              {fests.map((fest) => (
                <article key={fest._id} className='home-card'>
                  <div>
                    <div className='card-badges'>
                      <span className='pill'>Fest</span>
                    </div>
                    <h3>{fest.title}</h3>
                  </div>

                  <div className='card-meta'>
                    {fest.venue && (
                      <div className='card-meta-row'>
                        <MapPin size={15} />
                        <span>{fest.venue}</span>
                      </div>
                    )}
                    <div className='card-meta-row'>
                      <Calendar size={15} />
                      <span>
                        {new Date(fest.startDate).toLocaleDateString()} –{' '}
                        {new Date(fest.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    {fest.college && (
                      <div className='card-meta-row'>
                        <Building2 size={15} />
                        <Link to={`/colleges/${fest.college._id}`} className='card-college-link'>
                          {fest.college.name}
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Featured Events */}
        <section className='home-section'>
          <div className='home-section-header'>
            <div>
              <h2>Featured Events</h2>
              <p>Competitions, workshops, and showcases open for registration.</p>
            </div>
            <Link to='/explore' className='home-link'>
              View All Events <ArrowRight size={16} />
            </Link>
          </div>

          {!loading && events.length === 0 ? (
            <p className='home-status'>No published events available right now.</p>
          ) : (
            <div className='card-grid'>
              {events.map((ev) => (
                <article key={ev._id} className='home-card'>
                  <div>
                    <div className='card-badges'>
                      <span className='pill'>{ev.category || 'General'}</span>
                      <span className='pill pill-muted'>
                        {ev.isPaid ? `INR ${ev.fee}` : 'Free'}
                      </span>
                    </div>
                    <h3>
                      <Link to={`/events/${ev._id}`}>{ev.title}</Link>
                    </h3>
                  </div>

                  <div className='card-meta'>
                    <div className='card-meta-row'>
                      <MapPin size={15} />
                      <span>{ev.venue}</span>
                    </div>
                    <div className='card-meta-row'>
                      <Calendar size={15} />
                      <span>{ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}</span>
                    </div>
                    <div className='card-meta-row'>
                      <Users size={15} />
                      <span>{ev.participationType}</span>
                    </div>
                    {ev.college && (
                      <div className='card-meta-row'>
                        <Building2 size={15} />
                        <Link to={`/colleges/${ev.college._id}`} className='card-college-link'>
                          {ev.college.name}
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Verified Colleges */}
        <section className='home-section'>
          <div className='home-section-header'>
            <div>
              <h2>Verified Colleges</h2>
              <p>Browse host institutions and their upcoming programs.</p>
            </div>
          </div>

          {!loading && colleges.length === 0 ? (
            <p className='home-status'>No verified colleges listed yet.</p>
          ) : (
            <div className='card-grid'>
              {colleges.map((col) => (
                <article key={col._id} className='home-card'>
                  <h3>
                    <Link to={`/colleges/${col._id}`}>{col.name}</Link>
                  </h3>
                  <div className='card-meta'>
                    {col.address && (
                      <div className='card-meta-row'>
                        <MapPin size={15} />
                        <span>{col.address}</span>
                      </div>
                    )}
                    <div className='card-meta-row'>
                      <Building2 size={15} />
                      <span>ID: {col.collegeId}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer CTA */}
      <footer className='home-footer'>
        <h2>Host Your College Events on Evento</h2>
        <p>
          Verified colleges can publish fests, assign coordinators, and manage student registrations
          from one platform.
        </p>
        <Link to='/register-college' className='btn-light'>
          Apply for College Onboarding <ArrowRight size={16} />
        </Link>
      </footer>
    </div>
  );
}

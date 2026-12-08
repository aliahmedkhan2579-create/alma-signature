import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiPhone,
  FiMail,
  FiTruck,
  FiClock,
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
  FiArrowRight,
  FiHelpCircle,
  FiFileText
} from 'react-icons/fi';
import { api } from '../services/api';
import { Reveal } from '../components/MotionPrimitives';
import masterLogo from '../assets/alma-master-logo-tight.webp';

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Fragrance Consultation',
    message: '',
    website: '' // Anti-bot honeypot field
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = 'Please provide your full name (minimum 2 characters).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errors.email = 'Please provide a valid email address.';
    }
    if (!formData.subject.trim()) {
      errors.subject = 'Please select or enter an inquiry subject.';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errors.message = 'Please provide an inquiry message of at least 10 characters.';
    }
    return errors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const res = await api.submitContactInquiry(formData);
      if (res.success) {
        setSuccessMessage(
          res.message ||
            'Your inquiry has been successfully delivered to the Alma Signature Concierge. We will get back to you within 24 hours.'
        );
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: 'Fragrance Consultation',
          message: '',
          website: ''
        });
        setFieldErrors({});
      } else {
        setErrorMessage(res.message || 'Unable to submit your message. Please check the fields and try again.');
      }
    } catch (err) {
      setErrorMessage('Network connection error. Please verify your connection or reach us via phone or email directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#070707] text-white min-h-screen py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-16 lg:space-y-24">

        {/* 1. Hero Section */}
        <Reveal variant="fade-up" as="section" className="text-center relative max-w-3xl mx-auto space-y-5 pt-4">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-luxury-gold/10 rounded-full blur-[90px] pointer-events-none"
            aria-hidden="true"
          />

          <div className="flex justify-center mb-3">
            <img
              src={masterLogo}
              alt="Alma Signature — Crafted with 100% Pure Imported Perfume Oils"
              className="w-[125px] sm:w-[135px] max-w-[140px] h-auto mx-auto object-contain filter drop-shadow-[0_3px_12px_rgba(212,175,55,0.35)]"
            />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-luxury-gold/10 border border-luxury-gold/30 text-luxury-gold text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase">
            <span>Client Concierge</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white font-normal tracking-tight leading-[1.15]">
            We're Here to <span className="text-gradient font-medium">Assist You</span>
          </h1>

          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Connect with Alma Signature for assistance with your perfume orders and enquiries.
          </p>
        </Reveal>

        {/* 2. Main Two-Column Layout: Contact Information Cards & Contact Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

          {/* Left Column: Verified Contact Information Cards (lg:col-span-5) */}
          <Reveal variant="fade-up" delay={60} className="lg:col-span-5 space-y-6">

            {/* Email Card */}
            <div className="bg-luxury-card border border-luxury-border/80 hover:border-luxury-gold/40 rounded-2xl p-6 sm:p-7 space-y-3 transition-colors">
              <div className="flex items-center gap-3 text-luxury-gold">
                <div className="w-10 h-10 rounded-xl bg-luxury-gold/10 border border-luxury-gold/30 flex items-center justify-center">
                  <FiMail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-zinc-400 font-semibold block">
                    Official Email
                  </span>
                  <span className="text-[11px] text-zinc-500">Orders, Inquiries & Consultation</span>
                </div>
              </div>

              <div className="pt-1">
                <a
                  href="mailto:alma.signatureperfumes@gmail.com"
                  className="text-sm sm:text-base font-semibold text-white hover:text-luxury-gold transition-colors block break-all font-mono"
                  title="Email Alma Signature Concierge"
                >
                  alma.signatureperfumes@gmail.com
                </a>
              </div>
            </div>

            {/* Phone Card */}
            <div className="bg-luxury-card border border-luxury-border/80 hover:border-luxury-gold/40 rounded-2xl p-6 sm:p-7 space-y-3 transition-colors">
              <div className="flex items-center gap-3 text-luxury-gold">
                <div className="w-10 h-10 rounded-xl bg-luxury-gold/10 border border-luxury-gold/30 flex items-center justify-center">
                  <FiPhone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-zinc-400 font-semibold block">
                    Contact Phone
                  </span>
                  <span className="text-[11px] text-zinc-500">Voice Line (10:00 AM – 8:00 PM PKT)</span>
                </div>
              </div>

              <div className="pt-1">
                <a
                  href="tel:03363468045"
                  className="text-base sm:text-lg font-bold text-white hover:text-luxury-gold transition-colors block font-mono tracking-wider"
                  title="Call Alma Signature"
                >
                  0336 3468045
                </a>
                <span className="text-[11px] text-zinc-500 block pt-1">
                  Direct cellular voice line across Pakistan.
                </span>
              </div>
            </div>

            {/* Delivery Information Card */}
            <div className="bg-luxury-card border border-luxury-border/80 hover:border-luxury-gold/40 rounded-2xl p-6 sm:p-7 space-y-4 transition-colors">
              <div className="flex items-center gap-3 text-luxury-gold">
                <div className="w-10 h-10 rounded-xl bg-luxury-gold/10 border border-luxury-gold/30 flex items-center justify-center">
                  <FiTruck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-zinc-400 font-semibold block">
                    Delivery Across Pakistan
                  </span>
                  <span className="text-[11px] text-zinc-500">Nationwide Express Courier Dispatch</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1 text-xs text-zinc-300">
                <div className="flex items-center justify-between pb-2 border-b border-luxury-border/50">
                  <span className="text-zinc-400">Karachi Orders:</span>
                  <span className="font-semibold text-luxury-gold">Free Delivery</span>
                </div>
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-luxury-border/50 text-[11px] sm:text-xs">
                  <span className="text-zinc-400 whitespace-nowrap">Other Cities in Pakistan:</span>
                  <span className="font-semibold text-white whitespace-nowrap">Rs. 250 Delivery Charge</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Estimated Delivery:</span>
                  <span className="font-semibold text-white">3–4 Working Days</span>
                </div>
              </div>
            </div>

            {/* Atelier Operating Hours */}
            <div className="bg-luxury-card border border-luxury-border/80 rounded-2xl p-6 sm:p-7 space-y-2">
              <div className="flex items-center gap-3 text-luxury-gold">
                <div className="w-10 h-10 rounded-xl bg-luxury-gold/10 border border-luxury-gold/30 flex items-center justify-center">
                  <FiClock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-zinc-400 font-semibold block">
                    Atelier Consultation Hours
                  </span>
                  <span className="text-[11px] text-zinc-500">Dispatch Origin: Karachi, Pakistan</span>
                </div>
              </div>
              <p className="text-xs text-zinc-300 pt-2 leading-relaxed">
                Monday – Saturday: <strong className="text-white">10:00 AM – 8:00 PM PKT</strong><br />
                Sunday: Atelier closed for master blending & batch curation.
              </p>
            </div>

          </Reveal>

          {/* Right Column: Premium Contact Form (lg:col-span-7) */}
          <Reveal variant="fade-up" delay={140} className="lg:col-span-7 bg-luxury-card border border-luxury-border/80 rounded-3xl p-8 sm:p-10 lg:p-12 shadow-2xl relative overflow-hidden">
            <div className="space-y-2 mb-8">
              <span className="text-xs uppercase tracking-[0.2em] text-luxury-gold font-semibold block">
                Direct Inquiry Form
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-white font-normal">
                Send a Message to Our Concierge
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400">
                Please complete the form below. Our concierge reviews every inquiry with individualized care.
              </p>
            </div>

            {/* Success Alert */}
            {successMessage && (
              <div
                role="alert"
                className="mb-8 p-5 bg-green-950/40 border border-green-600/70 rounded-xl flex items-start gap-3.5 text-green-200 text-xs sm:text-sm leading-relaxed animate-fadeIn"
              >
                <FiCheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold text-green-300 block mb-0.5">Message Delivered Successfully</strong>
                  <span>{successMessage}</span>
                </div>
              </div>
            )}

            {/* Error Alert */}
            {errorMessage && (
              <div
                role="alert"
                className="mb-8 p-5 bg-red-950/40 border border-red-600/70 rounded-xl flex items-start gap-3.5 text-red-200 text-xs sm:text-sm leading-relaxed animate-fadeIn"
              >
                <FiAlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold text-red-300 block mb-0.5">Inquiry Submission Failed</strong>
                  <span>{errorMessage}</span>
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Anti-spam honeypot hidden from human patrons */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  tabIndex="-1"
                  autoComplete="off"
                />
              </div>
              
              {/* Full Name Field */}
              <div className="space-y-2">
                <label htmlFor="contact-name" className="block text-xs uppercase tracking-wider text-zinc-300 font-medium">
                  Full Name <span className="text-luxury-gold">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Tariq Mehmood"
                  required
                  className={`w-full bg-[#0d0d0d] border rounded-xl px-4 py-3.5 text-sm text-white placeholder-zinc-600 focus:outline-none transition-colors ${
                    fieldErrors.name
                      ? 'border-red-500 focus:border-red-400'
                      : 'border-luxury-border focus:border-luxury-gold'
                  }`}
                />
                {fieldErrors.name && (
                  <p className="text-[11px] text-red-400 mt-1">{fieldErrors.name}</p>
                )}
              </div>

              {/* Email & Phone Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Email Address Field */}
                <div className="space-y-2">
                  <label htmlFor="contact-email" className="block text-xs uppercase tracking-wider text-zinc-300 font-medium">
                    Email Address <span className="text-luxury-gold">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    required
                    className={`w-full bg-[#0d0d0d] border rounded-xl px-4 py-3.5 text-sm text-white placeholder-zinc-600 focus:outline-none transition-colors ${
                      fieldErrors.email
                        ? 'border-red-500 focus:border-red-400'
                        : 'border-luxury-border focus:border-luxury-gold'
                    }`}
                  />
                  {fieldErrors.email && (
                    <p className="text-[11px] text-red-400 mt-1">{fieldErrors.email}</p>
                  )}
                </div>

                {/* Phone Number Field (Optional) */}
                <div className="space-y-2">
                  <label htmlFor="contact-phone" className="block text-xs uppercase tracking-wider text-zinc-300 font-medium">
                    Phone Number <span className="text-zinc-500 text-[10px] normal-case">(Optional)</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. 0336 3468045"
                    className="w-full bg-[#0d0d0d] border border-luxury-border focus:border-luxury-gold rounded-xl px-4 py-3.5 text-sm text-white placeholder-zinc-600 focus:outline-none transition-colors font-mono"
                  />
                </div>

              </div>

              {/* Subject Dropdown */}
              <div className="space-y-2">
                <label htmlFor="contact-subject" className="block text-xs uppercase tracking-wider text-zinc-300 font-medium">
                  Inquiry Subject <span className="text-luxury-gold">*</span>
                </label>
                <select
                  id="contact-subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full bg-[#0d0d0d] border border-luxury-border focus:border-luxury-gold rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none transition-colors"
                >
                  <option value="Fragrance Consultation">Fragrance Consultation & Profiling</option>
                  <option value="Order & Delivery Inquiry">Order Status & Delivery Assistance</option>
                  <option value="Premium Collection Inquiry">Haute Parfumerie (Premium Line)</option>
                  <option value="Classic Collection Inquiry">Artisan Parfumerie (Classic Line)</option>
                  <option value="Corporate & Special Occasion Orders">Corporate & Bespoke Gifting</option>
                  <option value="Return / Policy Assistance">Return or Exchange Guidance</option>
                  <option value="Other Inquiries">General Patronage Inquiry</option>
                </select>
                {fieldErrors.subject && (
                  <p className="text-[11px] text-red-400 mt-1">{fieldErrors.subject}</p>
                )}
              </div>

              {/* Message Field */}
              <div className="space-y-2">
                <label htmlFor="contact-message" className="block text-xs uppercase tracking-wider text-zinc-300 font-medium">
                  Your Message <span className="text-luxury-gold">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="How can our concierge assist your fragrance curation today? Please share any preferences, notes, or specific requirements..."
                  required
                  className={`w-full bg-[#0d0d0d] border rounded-xl px-4 py-3.5 text-sm text-white placeholder-zinc-600 focus:outline-none transition-colors resize-y ${
                    fieldErrors.message
                      ? 'border-red-500 focus:border-red-400'
                      : 'border-luxury-border focus:border-luxury-gold'
                  }`}
                />
                {fieldErrors.message && (
                  <p className="text-[11px] text-red-400 mt-1">{fieldErrors.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-sheen w-full sm:w-auto inline-flex items-center justify-center gap-3 px-9 py-4 bg-gradient-to-r from-luxury-gold via-yellow-500 to-yellow-600 text-luxury-black font-semibold text-xs sm:text-sm uppercase tracking-widest rounded-xl hover:from-luxury-gold-light hover:to-yellow-400 transition-all duration-300 shadow-xl shadow-yellow-900/30 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {loading ? (
                    <span>Delivering Inquiry...</span>
                  ) : (
                    <>
                      <span>Transmit Inquiry</span>
                      <FiSend className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </div>

            </form>
          </Reveal>

        </div>

        {/* 3. Customer Assistance & Policy Links Navigation */}
        <Reveal variant="fade-up" as="section" className="bg-gradient-to-r from-luxury-card via-[#151515] to-luxury-card border border-luxury-border/80 rounded-3xl p-8 sm:p-12 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase tracking-[0.2em] text-luxury-gold font-semibold block">
              Concierge Guidance
            </span>
            <h3 className="font-serif text-2xl text-white font-normal">
              Customer Support &amp; Store Policies
            </h3>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-xl mx-auto">
              Review our policies on shipping timelines, return guarantees, and data protection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Link
              to="/shipping-policy"
              className="bg-[#0b0b0b] border border-luxury-border/60 hover:border-luxury-gold/50 rounded-xl p-5 space-y-2 transition-colors block group"
            >
              <div className="flex items-center gap-2 text-luxury-gold">
                <FiTruck />
                <span className="text-xs uppercase tracking-wider font-semibold group-hover:text-luxury-gold-light">
                  Shipping &amp; Delivery
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Free Delivery in Karachi. Flat Rs. 250 Nationwide across Pakistan. 3–4 working days transit.
              </p>
            </Link>

            <Link
              to="/return-policy"
              className="bg-[#0b0b0b] border border-luxury-border/60 hover:border-luxury-gold/50 rounded-xl p-5 space-y-2 transition-colors block group"
            >
              <div className="flex items-center gap-2 text-luxury-gold">
                <FiHelpCircle />
                <span className="text-xs uppercase tracking-wider font-semibold group-hover:text-luxury-gold-light">
                  15-Day Return Guarantee
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Our 15-day return policy and damaged-in-transit courier replacement procedures.
              </p>
            </Link>

            <Link
              to="/privacy-policy"
              className="bg-[#0b0b0b] border border-luxury-border/60 hover:border-luxury-gold/50 rounded-xl p-5 space-y-2 transition-colors block group"
            >
              <div className="flex items-center gap-2 text-luxury-gold">
                <FiFileText />
                <span className="text-xs uppercase tracking-wider font-semibold group-hover:text-luxury-gold-light">
                  Privacy &amp; Data Security
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                How patron contact data, addresses, and order records are secured under strict privacy standards.
              </p>
            </Link>
          </div>

          {/* Quick Return to Storefront */}
          <div className="pt-4 border-t border-luxury-border/40 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-zinc-400">
              Ready to explore our luxury extrait creations?
            </span>
            <div className="flex items-center gap-4">
              <Link
                to="/collections"
                className="text-xs uppercase tracking-widest text-zinc-300 hover:text-luxury-gold transition-colors font-semibold"
              >
                View Collections &rarr;
              </Link>
              <Link
                to="/shop"
                className="text-xs uppercase tracking-widest text-luxury-gold hover:text-luxury-gold-light transition-colors font-semibold"
              >
                Shop Fragrances &rarr;
              </Link>
            </div>
          </div>
        </Reveal>

      </div>
    </div>
  );
}

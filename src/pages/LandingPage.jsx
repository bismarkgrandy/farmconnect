import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ArrowRight,
  Leaf,
  Users,
  TrendingUp,
  Shield,
  Star,
  ChevronDown,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogin = () => {
    navigate("/login");
  };

  const handleSignup = () => {
    navigate("/signup");
  };

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Header */}
      <header className="fixed top-0 w-full bg-white/95 backdrop-blur-md border-b border-green-100 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg transform rotate-12">
                <Leaf className="w-6 h-6 text-white transform -rotate-12" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent">
                FarmConnect
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <button
                onClick={() => scrollToSection("home")}
                className="text-gray-700 hover:text-green-600 transition-colors font-medium"
              >
                Home
              </button>
              <button
                onClick={() => scrollToSection("features")}
                className="text-gray-700 hover:text-green-600 transition-colors font-medium"
              >
                Features
              </button>
              <button
                onClick={() => scrollToSection("testimonials")}
                className="text-gray-700 hover:text-green-600 transition-colors font-medium"
              >
                Testimonials
              </button>
              <button
                onClick={() => scrollToSection("contact")}
                className="text-gray-700 hover:text-green-600 transition-colors font-medium"
              >
                Contact
              </button>
            </nav>

            {/* Desktop Auth Buttons */}
            <div className="hidden md:flex items-center space-x-3">
              <button
                onClick={handleLogin}
                className="text-gray-700 hover:text-green-600 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-green-50"
              >
                Sign In
              </button>
              <button
                onClick={handleSignup}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Get Started
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-green-50 transition-colors"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6 text-gray-700" />
              ) : (
                <Menu className="w-6 h-6 text-gray-700" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-green-100 bg-white/95 backdrop-blur-md">
              <div className="flex flex-col space-y-3">
                <button
                  onClick={() => scrollToSection("home")}
                  className="text-left text-gray-700 hover:text-green-600 transition-colors font-medium py-2 px-2"
                >
                  Home
                </button>
                <button
                  onClick={() => scrollToSection("features")}
                  className="text-left text-gray-700 hover:text-green-600 transition-colors font-medium py-2 px-2"
                >
                  Features
                </button>
                <button
                  onClick={() => scrollToSection("testimonials")}
                  className="text-left text-gray-700 hover:text-green-600 transition-colors font-medium py-2 px-2"
                >
                  Testimonials
                </button>
                <button
                  onClick={() => scrollToSection("contact")}
                  className="text-left text-gray-700 hover:text-green-600 transition-colors font-medium py-2 px-2"
                >
                  Contact
                </button>
                <div className="pt-3 border-t border-green-100 space-y-3">
                  <button
                    onClick={handleLogin}
                    className="w-full text-left text-gray-700 hover:text-green-600 transition-colors font-medium py-2 px-2"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={handleSignup}
                    className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-3 rounded-lg font-semibold text-center"
                  >
                    Get Started
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="pt-16">
        <section
          id="home"
          className="relative min-h-screen flex items-center justify-center overflow-hidden"
        >
          {/* Animated Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-100 via-white to-blue-100">
            <div className="absolute top-20 left-10 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
            <div className="absolute top-40 right-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
            <div className="absolute -bottom-8 left-20 w-72 h-72 bg-yellow-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-4000"></div>
          </div>

          {/* Hero Content */}
          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="space-y-8">
              {/* Badge */}
              <div className="inline-flex items-center px-4 py-2 bg-green-100 rounded-full text-green-700 font-medium text-sm border border-green-200">
                <Leaf className="w-4 h-4 mr-2" />
                Connecting Farms to Tables
              </div>

              {/* Main Heading */}
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight">
                Fresh From Farm
                <br />
                <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  To Your Door
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Connect directly with local farmers. Get the freshest produce
                while supporting sustainable agriculture and local communities.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
                <button
                  onClick={handleSignup}
                  className="group bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 flex items-center space-x-2"
                >
                  <span>Start Shopping</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={handleLogin}
                  className="text-gray-700 border-2 border-gray-300 px-8 py-4 rounded-2xl text-lg font-semibold hover:bg-gray-50 transition-all duration-300 hover:border-gray-400"
                >
                  Sign In
                </button>
              </div>

              {/* Stats */}
              <div className="pt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">10K+</div>
                  <div className="text-gray-600">Happy Customers</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">500+</div>
                  <div className="text-gray-600">Local Farmers</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">50+</div>
                  <div className="text-gray-600">Cities Served</div>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <ChevronDown className="w-6 h-6 text-gray-400" />
          </div>
        </section>

        <div className="max-w-7xl mx-auto">
          {/* Main content container */}

          {/* About Section */}
          <section id="about" className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
                <div>
                  <h2 className="text-4xl font-bold text-gray-900 mb-6">
                    Revolutionizing Farm-to-Table
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
                      {" "}
                      Connection
                    </span>
                  </h2>
                  <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                    FarmConnect bridges the gap between dedicated farmers and
                    conscious consumers, eliminating middlemen to ensure fresher
                    produce, fair prices, and stronger community bonds. We're
                    not just a marketplace – we're a movement toward
                    sustainable, transparent food systems.
                  </p>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600 mb-2">
                        100%
                      </div>
                      <div className="text-sm text-gray-600">
                        Direct from Farm
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600 mb-2">
                        24h
                      </div>
                      <div className="text-sm text-gray-600">
                        Fresh Guarantee
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-12 lg:mt-0">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl transform rotate-3"></div>
                    <img
                      src="/farm.jpg"
                      alt="Farm landscape"
                      className="relative rounded-2xl shadow-xl w-full h-80 object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" className="py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">
                  Why Choose{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
                    FarmConnect
                  </span>
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Experience the difference of direct farm-to-table connections
                  with features designed for modern consumers and progressive
                  farmers.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[
                  {
                    icon: <TrendingUp className="w-8 h-8" />,
                    title: "Direct Delivery",
                    desc: "Skip the middleman and get farm-fresh produce delivered straight to your doorstep within 24 hours of harvest.",
                    color: "from-green-400 to-emerald-500",
                  },
                  {
                    icon: <Shield className="w-8 h-8" />,
                    title: "Trusted Network",
                    desc: "Connect with verified farmers who meet our strict quality and sustainability standards for complete peace of mind.",
                    color: "from-blue-400 to-cyan-500",
                  },
                  {
                    icon: <Leaf className="w-8 h-8" />,
                    title: "Sustainable Practices",
                    desc: "Support eco-friendly farming methods and reduce your carbon footprint with locally sourced, organic produce.",
                    color: "from-emerald-400 to-teal-500",
                  },
                ].map((feature, idx) => (
                  <div key={idx} className="group">
                    <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                      <div
                        className={`inline-flex p-4 rounded-xl bg-gradient-to-r ${feature.color} text-white mb-6 group-hover:scale-110 transition-transform duration-300`}
                      >
                        {feature.icon}
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-4">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Contact Section */}
          <section
            id="contact"
            className="py-20 bg-gradient-to-br from-green-600 to-emerald-700"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold text-white mb-4">
                  Ready to Get Started?
                </h2>
                <p className="text-xl text-green-100 max-w-2xl mx-auto">
                  Join thousands of satisfied customers and farmers building a
                  better food system together.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 hover:bg-white/20 transition-all duration-300">
                    <Phone className="w-8 h-8 text-white mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Call Us
                    </h3>
                    <p className="text-green-100">+233 248282758</p>
                  </div>
                </div>

                <div className="text-center">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 hover:bg-white/20 transition-all duration-300">
                    <Mail className="w-8 h-8 text-white mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Email Us
                    </h3>
                    <p className="text-green-100">support@farmconnect.com</p>
                  </div>
                </div>

                <div className="text-center">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 hover:bg-white/20 transition-all duration-300">
                    <MapPin className="w-8 h-8 text-white mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Visit Us
                    </h3>
                    <p className="text-green-100">123 Farm Street, Accra</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Benefits Section */}
          <section className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Why Choose{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
                    FarmConnect
                  </span>
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    icon: "💰",
                    text: "Save 30% by buying directly from farms",
                  },
                  {
                    icon: "🌱",
                    text: "Access to 100% organic and sustainable produce",
                  },
                  { icon: "🤝", text: "Empower local farmers and communities" },
                  {
                    icon: "📱",
                    text: "Real-time communication and order tracking",
                  },
                ].map((benefit, idx) => (
                  <div key={idx} className="text-center group">
                    <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                      {benefit.icon}
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {benefit.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Testimonials Section */}
          <section className="flex flex-col gap-10 px-4 py-10">
            <h1 className="text-[#111b0e] text-4xl font-black">
              What Our Users Say
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  name: "Sarah K.",
                  feedback:
                    "FarmConnect has changed the way I buy vegetables. Fresh and affordable!",
                },
                {
                  name: "John D.",
                  feedback:
                    "As a farmer, I've expanded my customer base and improved my income.",
                },
                {
                  name: "Linda P.",
                  feedback:
                    "I love knowing exactly where my food comes from and supporting local farms.",
                },
              ].map((testimonial, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-3 rounded-lg border border-[#d5e7d0] bg-white p-4"
                >
                  <p className="text-[#111b0e] text-sm italic">
                    “{testimonial.feedback}”
                  </p>
                  <div className="text-[#5f974e] text-xs font-bold">
                    - {testimonial.name}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        {/* End main content container */}

        {/* Footer Section */}
        <footer className="bg-gray-900 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* Logo and Description */}
              <div className="col-span-1 md:col-span-2">
                <div className="flex items-center mb-4">
                  <Leaf className="w-8 h-8 text-green-400 mr-3" />
                  <span className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                    FarmConnect
                  </span>
                </div>
                <p className="text-gray-300 mb-4 max-w-md">
                  Connecting farmers directly with consumers for fresher
                  produce, fair prices, and sustainable communities.
                </p>
                <div className="flex space-x-4">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center hover:bg-green-500 cursor-pointer transition-colors">
                    <span className="text-sm font-bold">f</span>
                  </div>
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center hover:bg-green-500 cursor-pointer transition-colors">
                    <span className="text-sm font-bold">t</span>
                  </div>
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center hover:bg-green-500 cursor-pointer transition-colors">
                    <span className="text-sm font-bold">in</span>
                  </div>
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>
                    <a
                      href="#about"
                      className="hover:text-green-400 transition-colors"
                    >
                      About Us
                    </a>
                  </li>
                  <li>
                    <a
                      href="#features"
                      className="hover:text-green-400 transition-colors"
                    >
                      Features
                    </a>
                  </li>
                  <li>
                    <a
                      href="#contact"
                      className="hover:text-green-400 transition-colors"
                    >
                      Contact
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-green-400 transition-colors"
                    >
                      Blog
                    </a>
                  </li>
                </ul>
              </div>

              {/* Legal */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Legal</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>
                    <a
                      href="#"
                      className="hover:text-green-400 transition-colors"
                    >
                      Privacy Policy
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-green-400 transition-colors"
                    >
                      Terms of Service
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-green-400 transition-colors"
                    >
                      Support
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-green-400 transition-colors"
                    >
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="border-t border-gray-800 mt-8 pt-8 text-center">
              <p className="text-gray-400">
                &copy; {new Date().getFullYear()} FarmConnect. All rights
                reserved. Made with ❤️ for farmers and consumers.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default LandingPage;

import { Link, useNavigate } from 'react-router-dom';
import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

const Navbar = () => {
    const { isAuthenticated, logout } = useContext(AuthContext); // USE CONTEXT HERE
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const navigate = useNavigate();
    
    const handleLogout = () => {
        logout(); // USE CONTEXT LOGOUT
        setIsMobileMenuOpen(false);
        navigate('/');
    }
    
    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    }
    
    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    }
    
    return ( 
        <nav className='bg-white shadow-md sticky top-0 z-50'>
            <div className='container mx-auto px-4'>
                <div className='flex justify-between items-center h-16'>
                    {/* Logo */}
                    <Link
                    to="/"
                    className='flex items-center space-x-2 text-2xl font-bold text-pink-600 hover:text-pink-700 transition-colors'
                    onClick={closeMobileMenu}
                    >
                        <svg 
                        className="w-8 h-8" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                        >
                            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                        </svg>
                        <span>Airbrb</span>
                    </Link>
                    {/* Navigation Link */}
                    <div className='hidden md:flex items-center space-x-6'>
                        <Link 
                        to="/"
                        className='text-gray-700 hover:text-pink-600 font-medium transition-colors'>
                            All listings
                        </Link>
                        {isAuthenticated ? (
                            <>
                            <Link
                                to="/hosted-listings"
                                className='text-gray-700 hover:text-pink-600 font-medium transition-colors'
                            >
                                My listings
                            </Link>
                            {/* Notifications Icon (for bonus feature) */}
                            <button className="relative p-2 text-gray-700 hover:text-pink-600 transition-colors">
                            <svg 
                                className="w-6 h-6" 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                            >
                                <path 
                                strokeLinecap="round" 
                                strokeLinejoin="round" 
                                strokeWidth={2} 
                                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" 
                                />
                            </svg>
                            {/* Notification badge */}
                            <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                                3
                            </span>
                            </button>
                            <button
                                onClick={handleLogout}
                                className='px-4 py-2 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors shadow-sm'
                            >
                                Logout
                            </button>
                            </>
                        ): (
                        <>
                            <Link 
                                to="/login"
                                className='px-4 py-2 text-gray-700 hover:text-pink-600 font-medium transition-colors'>
                                Login    
                            </Link>   
                            <Link 
                                to="/register" 
                                className="px-4 py-2 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors shadow-sm"
                                >
                                Sign Up
                            </Link> 
                        </>
                    )}
                    </div>
                    {/* Mobile Menu Button */}
                    <button
                        className='md:hidden p-2 text-gray-700 hover:text-pink-600 focus:outline-none'
                        onClick={toggleMobileMenu}
                        aria-label="Toggle mobile menu"
                    >
                        {isMobileMenuOpen ? (
                            // X icon when menu is open
                            <svg 
                                className="w-6 h-6" 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                            >
                                <path 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round" 
                                    strokeWidth={2} 
                                    d="M6 18L18 6M6 6l12 12" 
                                />
                            </svg>
                        ) : (
                            // Hamburger icon when menu is closed
                            <svg 
                                className="w-6 h-6" 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                            >
                                <path 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round" 
                                    strokeWidth={2} 
                                    d="M4 6h16M4 12h16M4 18h16" 
                                />
                            </svg>
                        )}
                    </button>
                </div>

                {/* Mobile Menu (conditionally rendered) */}
                {isMobileMenuOpen && (
                    <div className="md:hidden pb-4 border-t border-gray-200 pt-4">
                        <div className="flex flex-col space-y-3">
                            <Link 
                                to="/" 
                                className="text-gray-700 hover:text-pink-600 font-medium py-2 transition-colors"
                                onClick={closeMobileMenu}
                            >
                                All Listings
                            </Link>
                            
                            {isAuthenticated ? (
                            <>
                                <Link 
                                    to="/hosted-listings" 
                                    className="text-gray-700 hover:text-pink-600 font-medium py-2 transition-colors"
                                    onClick={closeMobileMenu}
                                >
                                    My Listings
                                </Link>
                                <button 
                                    onClick={handleLogout}
                                    className="px-4 py-2 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors text-center"
                                >
                                    Logout
                                </button>
                            </>
                            ) : (
                            <>
                                <Link 
                                    to="/login" 
                                    className="text-gray-700 hover:text-pink-600 font-medium py-2 transition-colors"
                                    onClick={closeMobileMenu}
                                >
                                    Login
                                </Link>
                                <Link 
                                    to="/register" 
                                    className="px-4 py-2 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors text-center"
                                    onClick={closeMobileMenu}
                                >
                                    Sign Up
                                </Link>
                            </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    )
}

export default Navbar
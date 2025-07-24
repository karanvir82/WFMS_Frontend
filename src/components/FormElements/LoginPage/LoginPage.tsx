
'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';

export default function HomePage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();
    const { data: session, status } = useSession();

    // Redirect authenticated users based on role
    useEffect(() => {
        if (status === 'authenticated' && session?.user) {
            // const role = session.user.role;
            const role = (session.user as { role?: string })?.role;

            if (role === 'admin') {
                router.push('/admin/dashboard');
            } else if (role === 'pm') {
                router.push('/pm/dashboard');
            } else if (role === 'employee') {
                router.push('/employee/dashboard');
            } else {
                setError('Unknown role. Please contact support.');
            }
        }
    }, [status, session, router]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const result = await signIn('credentials', {
                redirect: false,
                email,
                password,
            });

            if (result?.error) {
                setError(result.error || 'Login failed. Please try again.');
            } else {
                // NextAuth will handle session; middleware will redirect
                router.push('/dashboard');
            }
        } catch (error) {
            setError('An error occurred. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    // Handle "Remember Me" with secure cookie (optional)
    useEffect(() => {
        if (rememberMe) {
            document.cookie = `saved_email=${email}; path=/; max-age=31536000`; // 1 year
            document.cookie = `saved_password=${password}; path=/; max-age=31536000`;
        } else {
            document.cookie = 'saved_email=; path=/; max-age=0';
            document.cookie = 'saved_password=; path=/; max-age=0';
        }
    }, [rememberMe, email, password]);

    // Load saved credentials on mount
    useEffect(() => {
        const getCookie = (name: string) => {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) return parts.pop()?.split(';').shift();
            return '';
        };

        const savedEmail = getCookie('saved_email');
        const savedPassword = getCookie('saved_password');
        if (savedEmail && savedPassword) {
            setEmail(savedEmail);
            setPassword(savedPassword);
            setRememberMe(true);
        }
    }, []);

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#F5F5F5]">
            <div className="w-screen h-screen bg-[#F5F5F5] rounded-lg">
                <div className="flex flex-col md:flex-row items-center justify-between w-full h-full bg-[#F5F5F5] rounded-lg shadow-lg">
                    {/* Login Form */}
                    <div className="w-full md:w-[50%] h-full flex flex-col justify-center items-center py-8">
                        <div className="p-6 w-full max-w-md">
                            <h1 className="text-4xl font-semibold text-[#1398EA] mb-4">Welcome!</h1>
                            <p className="text-l text-[#7A798E] mb-4">Enter your e-mail and password to sign in</p>

                            {error && (
                                <div className="mb-4 text-red-500 text-sm text-center">{error}</div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="mt-8 mb-4">
                                    <label htmlFor="email" className="block text-xl text-[#000000] mb-2">
                                        Email
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            id="email"
                                            placeholder="Your Email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2 border border-[#DDDDDD] rounded-lg text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#DDDDDD] bg-white"
                                            required
                                        />
                                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                                            <Image
                                                src="/images/icon/email.svg"
                                                alt="Email Icon"
                                                width={18}
                                                height={18}
                                                className="object-contain"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="my-4">
                                    <label htmlFor="password" className="block text-xl text-[#000000] mb-2">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="password"
                                            placeholder="Your Password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full pl-10 pr-10 py-2 border border-[#DDDDDD] rounded-lg text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#DDDDDD] bg-white"
                                            required
                                        />
                                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                                            <Image
                                                src="/images/icon/lock.svg"
                                                alt="Password Icon"
                                                width={17}
                                                height={17}
                                                className="object-contain"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={togglePasswordVisibility}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                                        >
                                            <Image
                                                src={showPassword ? '/images/icon/eye.svg' : '/images/icon/eye-off.svg'}
                                                alt="Toggle Password Visibility"
                                                width={20}
                                                height={20}
                                                className="object-contain"
                                            />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center mb-6">
                                    <input
                                        type="checkbox"
                                        id="rememberMe"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="mr-2"
                                    />
                                    <label htmlFor="rememberMe" className="text-l text-[#000000]">
                                        Remember Me
                                    </label>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full py-3 my-4 rounded-xl bg-gradient-to-r from-[#05DFF8] via-[#158BE8] to-[#2B5DE6] text-white text-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Signing In...' : 'Sign In'}
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="w-full h-full md:w-[50%] mt-6 md:mt-0 mb-0 p-10">
                        <div className="relative w-full h-full">
                            <Image
                                src="/images/homepage/homepage.png"
                                alt="Background"
                                layout="fill"
                                objectFit="cover"
                                className="rounded-lg"
                            />
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                <Image
                                    src="/images/homepage/homelogo.svg"
                                    alt="Logo"
                                    width={500}
                                    height={500}
                                    className="object-contain"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
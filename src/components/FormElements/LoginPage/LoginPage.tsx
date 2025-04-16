import Image from "next/image";

const HomePage = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-[#F5F5F5]">
            <div className="w-screen h-screen bg-[#F5F5F5] rounded-lg">
                <div className="flex flex-col md:flex-row items-center justify-between w-full h-full bg-[#F5F5F5] rounded-lg shadow-lg">
                    {/* Login Form */}
                    <div className="w-full md:w-[50%] h-full flex flex-col justify-center items-center py-8">
                        <div className="p-6 w-full max-w-md">
                            <h1 className="text-5xl font-semibold text-[#1398EA] mb-4">Welcome!</h1>
                            <p className="text-l text-[#7A798E] mb-6">Enter your e-mail and password to sign in</p>

                            {/* Email Input with Label */}
                            <div className="mt-8 mb-4">
                                <label htmlFor="email" className="block text-2xl text-[#000000] mb-2">Email</label>
                                <div className="relative">
                                    <input
                                        type="email"
                                        id="email"
                                        placeholder="Your Email"
                                        className="w-full pl-10 pr-4 py-2 border border-[#DDDDDD] rounded-md text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#DDDDDD] bg-white"
                                    />
                                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                                        <Image
                                            src="/images/icon/email.svg" // Replace with your email SVG path
                                            alt="Email Icon"
                                            width={18}
                                            height={18}
                                            className="object-contain"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Password Input with Label and Custom SVG Icon */}
                            <div className="my-4">
                                <label htmlFor="password" className="block text-2xl text-[#000000] mb-2">Password</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        id="password"
                                        placeholder="Your Password"
                                        className="w-full pl-10 pr-4 py-2 border border-[#DDDDDD] rounded-md text-[#000000] focus:outline-none focus:ring-2 focus:ring-[#DDDDDD] bg-white"
                                    />
                                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                                        <Image
                                            src="/images/icon/lock.svg" // Replace with your password SVG path
                                            alt="Password Icon"
                                            width={17}
                                            height={17}
                                            className="object-contain"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Remember Me Checkbox */}
                            <div className="flex items-center mb-6">
                                <input
                                    type="checkbox"
                                    id="rememberMe"
                                    className="mr-2"
                                />
                                <label htmlFor="rememberMe" className="text-l text-[#000000]">
                                    Remember Me
                                </label>
                            </div>

                            {/* Sign In Button */}
                            <button
                                className="w-full py-3 my-4 rounded-xl bg-gradient-to-r from-[#05DFF8] via-[#158BE8] to-[#2B5DE6] text-white text-lg font-medium hover:opacity-90 transition-opacity"
                            >
                                Sign In
                            </button>
                        </div>
                    </div>

                    {/* Image Section */}
                    <div className="w-full h-full md:w-[50%] mt-6 md:mt-0 mb-0 p-2">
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
                                    width={250}
                                    height={250}
                                    className="object-contain"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;

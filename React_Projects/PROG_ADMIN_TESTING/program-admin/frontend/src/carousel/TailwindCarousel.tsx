
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const TailwindCarousel = () => {
    return (
        <div className="w-full max-w-4xl mx-auto">
            <Swiper
                modules={[Pagination]}
                spaceBetween={50}
                slidesPerView={1}
                pagination={{ clickable: true }}
            >
                <SwiperSlide>
                    <div className="h-64 flex items-center justify-center text-white text-2xl font-bold">
                        <div className='grid grid-rows-1'>
                            <h3 className='text-white mb-4'>What's New</h3>
                            <span className='text-sm mb-4'>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.</span>
                            <button type="submit" className="w-3/4 bg-orange-500 text-white py-2 rounded-md">Sign In</button>
                        </div>
                    </div>
                </SwiperSlide>
                <SwiperSlide>
                    <div className="h-64 flex items-center justify-center text-white text-2xl font-bold">
                        <div className='grid grid-rows-1'>
                            <h3 className='text-white mb-4'>What's New</h3>
                            <span className='text-sm mb-4'>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.</span>
                            <button type="submit" className="w-3/4 bg-orange-500 text-white py-2 rounded-md">Sign In</button>
                        </div>
                    </div>
                </SwiperSlide>
                <SwiperSlide>
                    <div className="h-64 flex items-center justify-center text-white text-2xl font-bold">
                        <div className='grid grid-rows-1'>
                            <h3 className='text-white mb-4'>What's New</h3>
                            <span className='text-sm mb-4'>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.</span>
                            <button type="submit" className="w-3/4 bg-orange-500 text-white py-2 rounded-md">Sign In</button>
                        </div>
                    </div>
                </SwiperSlide>
            </Swiper>
        </div>
    );
};

export default TailwindCarousel;

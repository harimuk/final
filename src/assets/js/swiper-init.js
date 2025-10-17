// Inisialisasi Swiper
document.addEventListener("DOMContentLoaded", () => {
  const swiper = new Swiper(".mySwiper", {
    slidesPerView: 6,
    spaceBetween: 30,
    loop: true,
    autoplay: {
      delay: 0,
      disableOnInteraction: false
    },
    speed: 4000,
    allowTouchMove: false,
    breakpoints: {
      0: { slidesPerView: 3 },
      768: { slidesPerView: 5 },
      992: { slidesPerView: 6 },
    }
  });
});

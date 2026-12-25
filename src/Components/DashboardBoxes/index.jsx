import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/free-mode";
import { Navigation, FreeMode } from "swiper/modules";
import { GoGift } from "react-icons/go";
import { FiUsers, FiArrowUpRight } from "react-icons/fi";
import { RiProductHuntLine } from "react-icons/ri";
import { TbCategory2 } from "react-icons/tb";
import { MyContext } from "../../App";

const CARDS = [
  {
    key: "users",
    label: "Total Users",
    sub: "Registered accounts",
    to: "/users",
    grad: "linear-gradient(135deg, #059669 0%, #10b981 55%, #14b8a6 100%)",
    shadow: "0 12px 28px -10px rgba(16, 185, 129, 0.55)",
    Icon: FiUsers,
  },
  {
    key: "orders",
    label: "Total Orders",
    sub: "All marketplace orders",
    to: "/orders",
    grad: "linear-gradient(135deg, #2563eb 0%, #3b82f6 55%, #06b6d4 100%)",
    shadow: "0 12px 28px -10px rgba(59, 130, 246, 0.55)",
    Icon: GoGift,
  },
  {
    key: "products",
    label: "Total Products",
    sub: "Active catalog items",
    to: "/products",
    grad: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 55%, #a855f7 100%)",
    shadow: "0 12px 28px -10px rgba(124, 58, 237, 0.55)",
    Icon: RiProductHuntLine,
  },
  {
    key: "category",
    label: "Total Categories",
    sub: "Storefront sections",
    to: "/category/list",
    grad: "linear-gradient(135deg, #e11d48 0%, #ec4899 55%, #f97316 100%)",
    shadow: "0 12px 28px -10px rgba(236, 72, 153, 0.55)",
    Icon: TbCategory2,
  },
];

const DashboardBoxes = (props) => {
  const context = useContext(MyContext);

  return (
    <Swiper
      slidesPerView={4}
      spaceBetween={14}
      navigation={context?.windowWidth < 1100 ? false : true}
      modules={[Navigation, FreeMode]}
      freeMode={true}
      breakpoints={{
        300: { slidesPerView: 1.15, spaceBetween: 10 },
        550: { slidesPerView: 2, spaceBetween: 12 },
        900: { slidesPerView: 3, spaceBetween: 12 },
        1100: { slidesPerView: 4, spaceBetween: 14 },
      }}
      className="dashboardBoxesSlider mb-5"
    >
      {CARDS.map(({ key, label, sub, to, grad, shadow, Icon }) => {
        const val = Number(props?.[key] || 0).toLocaleString("en-IN");
        return (
          <SwiperSlide key={key}>
            <Link
              to={to}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "20px 18px",
                borderRadius: 5,
                background: grad,
                boxShadow: shadow,
                textDecoration: "none",
                color: "#fff",
                position: "relative",
                overflow: "hidden",
                transition: "transform 0.22s ease, filter 0.22s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.filter = "brightness(1.04)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.filter = "none";
              }}
            >
              <span
                style={{
                  position: "absolute",
                  right: -20,
                  top: -22,
                  width: 96,
                  height: 96,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.14)",
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 4,
                  background: "rgba(255,255,255,0.22)",
                  backdropFilter: "blur(6px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  fontSize: 22,
                }}
              >
                <Icon />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.9 }}>{label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.15, letterSpacing: "-0.02em" }}>
                  {val}
                </div>
                <div style={{ fontSize: 10.5, opacity: 0.78, marginTop: 2 }}>{sub}</div>
              </div>
              <FiArrowUpRight size={18} style={{ opacity: 0.85, flexShrink: 0 }} />
            </Link>
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
};

export default DashboardBoxes;

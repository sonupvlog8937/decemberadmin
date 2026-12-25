import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import Dialog from "@mui/material/Dialog";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Slide from "@mui/material/Slide";
import { RiMenu2Line } from "react-icons/ri";
import { FaRegUser } from "react-icons/fa6";
import { IoMdLogOut, IoMdClose } from "react-icons/io";
import { FiSearch, FiPlus, FiArrowRight, FiUsers } from "react-icons/fi";
import { RxDashboard } from "react-icons/rx";
import { TbAdjustments, TbCategory, TbChartLine } from "react-icons/tb";
import { IoBagCheckOutline, IoStorefrontOutline, IoWalletOutline, IoImageOutline } from "react-icons/io5";
import { MdLocalOffer, MdOutlinePercent, MdOutlineArticle, MdOutlineRateReview, MdOutlinePermMedia } from "react-icons/md";
import { RiProductHuntLine } from "react-icons/ri";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { MyContext } from "../../App";
import OrderSoundNotifier from "../OrderSoundNotifier";
import { PwaInstallButton } from "../PwaInstallPrompt";
import { fetchDataFromApi } from "../../utils/api";
import AddProduct from "../../Pages/Products/addProduct";
import AddHomeSlide from "../../Pages/HomeSliderBanners/addHomeSlide";
import AddCategory from "../../Pages/Categegory/addCategory";
import AddSubCategory from "../../Pages/Categegory/addSubCategory";
import AddAddress from "../../Pages/Address/addAddress";
import EditCategory from "../../Pages/Categegory/editCategory";
import EditProduct from "../../Pages/Products/editProduct";
import { AddBannerV1 } from "../../Pages/Banners/addBannerV1";
import { EditBannerV1 } from "../../Pages/Banners/editBannerV1";
import { BannerList2_AddBanner } from "../../Pages/Banners/bannerList2_AddBanner";
import { BannerList2_Edit_Banner } from "../../Pages/Banners/bannerList2_Edit_Banner";
import AddBlog from "../../Pages/Blog/addBlog";
import EditBlog from "../../Pages/Blog/editBlog";
import EditHomeSlide from "../../Pages/HomeSliderBanners/editHomeSlide";

import "../ui-theme.css";
import "./header-theme.css";

const Transition = React.forwardRef(function Transition(props, ref) {
  return (
    <Slide
      direction="up"
      ref={ref}
      {...props}
      timeout={{ enter: 420, exit: 280 }}
      easing={{ enter: "cubic-bezier(.2,.8,.2,1)", exit: "ease-in" }}
    />
  );
});

const GO_MARKET_SHOP_SELLERS = [
  "GROCERY_SELLER", "FASHION_SELLER", "ELECTRONICS_SELLER", "MEDICAL_SELLER",
  "BEAUTY_SELLER", "HOME_KITCHEN_SELLER", "GIFTS_TOYS_SELLER",
  "BOOKS_STATIONERY_SELLER", "JEWELLERY_SELLER", "HARDWARE_SELLER", "AUTOMOBILE_SELLER",
];

const SELLER_ROLES = ["SELLER", "MARKET_SELLER", "RESTAURANT_SELLER", ...GO_MARKET_SHOP_SELLERS];

const prettyRole = (role) =>
  (role || "")
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");

const ROUTE_TITLES = [
  { prefix: "/product/addRams", title: "Manage RAM" },
  { prefix: "/product/addSize", title: "Manage Size" },
  { prefix: "/product/addWeight", title: "Manage Weight" },
  { prefix: "/order-analytics", title: "Order Analytics" },
  { prefix: "/commerce-settings", title: "Commerce Settings" },
  { prefix: "/commission-configuration", title: "Commission Config" },
  { prefix: "/go-market", title: "Go Market Hub" },
  { prefix: "/seller/store-ops", title: "Store Operations" },
  { prefix: "/seller/go-market", title: "Go Market Profile" },
  { prefix: "/wallet", title: "Wallet & Payouts" },
  { prefix: "/coupons", title: "Offers & Coupons" },
  { prefix: "/products", title: "Products" },
  { prefix: "/product", title: "Product Details" },
  { prefix: "/orders", title: "Orders" },
  { prefix: "/users", title: "Users & Roles" },
  { prefix: "/category", title: "Categories" },
  { prefix: "/subCategory", title: "Sub Categories" },
  { prefix: "/reviews", title: "Reviews" },
  { prefix: "/blog", title: "Blog Posts" },
  { prefix: "/banners", title: "Banners Hub" },
  { prefix: "/bannerV1", title: "Banners V1" },
  { prefix: "/bannerlist2", title: "Banners V2" },
  { prefix: "/homeSlider", title: "Home Slider" },
  { prefix: "/manageLogo", title: "Manage Logo" },
  { prefix: "/riders", title: "Delivery Riders" },
  { prefix: "/profile", title: "Profile" },
  { prefix: "/store-profile", title: "Store Profile" },
  { prefix: "/", title: "Dashboard" },
];

const getInitials = (name) => {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "ZD";
  return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const Header = () => {
  const [anchorMyAcc, setAnchorMyAcc] = useState(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [cmdIdx, setCmdIdx] = useState(0);
  const cmdInputRef = useRef(null);
  const openMyAcc = Boolean(anchorMyAcc);

  const history = useNavigate();
  const context = useContext(MyContext);
  const location = useLocation();

  const role = context?.userData?.role || "";
  const isAdmin = role === "ADMIN";
  const isViceAdmin = role === "VICE_ADMIN";
  const isSeller = SELLER_ROLES.includes(role);
  const isMarketSeller = role === "MARKET_SELLER";
  const isRestaurantSeller = role === "RESTAURANT_SELLER";
  const isGoMarketSeller = GO_MARKET_SHOP_SELLERS.includes(role) || isRestaurantSeller;
  const canManageProducts = isAdmin || (isSeller && !isMarketSeller);

  useEffect(() => {
    fetchDataFromApi("/api/logo").then((res) => {
      const logoUrl = res?.logo?.[0]?.logo;
      if (logoUrl) localStorage.setItem("logo", logoUrl);
    });
  }, []);

  useEffect(() => { setAvatarFailed(false); }, [context?.userData?.avatar]);

  // Ctrl+K / Cmd+K global shortcut for Command Palette
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
        setCmdQuery("");
        setCmdIdx(0);
      } else if (e.key === "Escape" && cmdOpen) {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cmdOpen]);

  useEffect(() => {
    if (cmdOpen) setTimeout(() => cmdInputRef.current?.focus(), 40);
  }, [cmdOpen]);

  const commands = useMemo(() => {
    const list = [
      { label: "Dashboard", group: "Navigate", to: "/", icon: RxDashboard, color: "#3b82f6" },
      { label: "My Profile", group: "Account", to: "/profile", icon: FaRegUser, color: "#6366f1" },
    ];
    if (canManageProducts) {
      list.push(
        { label: isRestaurantSeller ? "+ Add Menu Item" : "+ Add Product", group: "Action", color: "#f97316", icon: FiPlus, action: () => context?.setIsOpenFullScreenPanel({ open: true, model: "Add Product" }) },
        { label: "Products", group: "Navigate", to: "/products", icon: RiProductHuntLine, color: "#f97316" },
        { label: "Add / Manage RAM", group: "Attributes", to: "/product/addRams", icon: TbAdjustments, color: "#7c3aed" },
        { label: "Add / Manage Size", group: "Attributes", to: "/product/addSize", icon: TbAdjustments, color: "#ec4899" },
        { label: "Add / Manage Weight", group: "Attributes", to: "/product/addWeight", icon: TbAdjustments, color: "#06b6d4" },
      );
    }
    if (isAdmin || isViceAdmin || isSeller) {
      list.push(
        { label: "Orders", group: "Navigate", to: "/orders", icon: IoBagCheckOutline, color: "#10b981" },
      );
    }
    if (isAdmin || isSeller) {
      list.push(
        { label: "Reviews", group: "Navigate", to: "/reviews", icon: MdOutlineRateReview, color: "#f59e0b" },
        { label: "Wallet & Transactions", group: "Finance", to: "/wallet/transactions", icon: IoWalletOutline, color: "#059669" },
      );
    }
    if (isAdmin) {
      list.push(
        { label: "Order Analytics", group: "Navigate", to: "/order-analytics", icon: TbChartLine, color: "#ec4899" },
        { label: "+ Add Category", group: "Action", color: "#4f46e5", icon: FiPlus, action: () => context?.setIsOpenFullScreenPanel({ open: true, model: "Add New Category" }) },
        { label: "Categories", group: "Catalog", to: "/category/list", icon: TbCategory, color: "#4f46e5" },
        { label: "Sub Categories", group: "Catalog", to: "/subCategory/list", icon: TbCategory, color: "#3b82f6" },
        { label: "Users & Sellers", group: "Management", to: "/users", icon: FiUsers, color: "#8b5cf6" },
        { label: "Delivery Riders", group: "Management", to: "/riders", icon: FiUsers, color: "#0891b2" },
        { label: "Coupons", group: "Management", to: "/coupons", icon: MdLocalOffer, color: "#ec4899" },
        { label: "Commission Configuration", group: "Finance", to: "/commission-configuration", icon: MdOutlinePercent, color: "#4f46e5" },
        { label: "Commerce Settings", group: "Go Market", to: "/commerce-settings", icon: IoStorefrontOutline, color: "#f97316" },
        { label: "Go Market Markets", group: "Go Market", to: "/go-market/markets", icon: IoStorefrontOutline, color: "#ea580c" },
        { label: "Go Market Categories", group: "Go Market", to: "/go-market/categories", icon: IoStorefrontOutline, color: "#f59e0b" },
        { label: "Banners Hub", group: "Media", to: "/banners/management", icon: MdOutlinePermMedia, color: "#14b8a6" },
        { label: "Home Slider", group: "Media", to: "/homeSlider/list", icon: MdOutlinePermMedia, color: "#65a30d" },
        { label: "Blog Posts", group: "Content", to: "/blog/list", icon: MdOutlineArticle, color: "#9333ea" },
        { label: "Manage Logo", group: "Content", to: "/manageLogo", icon: IoImageOutline, color: "#e11d48" },
      );
    }
    if (isGoMarketSeller) {
      list.push(
        { label: isRestaurantSeller ? "Kitchen Operations" : "Store Operations", group: "Quick Commerce", to: "/seller/store-ops", icon: IoStorefrontOutline, color: "#f97316" },
        { label: "Coupons & Offers", group: "Quick Commerce", to: "/coupons", icon: MdLocalOffer, color: "#ec4899" },
      );
    }
    if (isViceAdmin) {
      list.push({ label: "Users Info", group: "Management", to: "/users", icon: FiUsers, color: "#8b5cf6" });
    }
    return list;
  }, [isAdmin, isViceAdmin, isSeller, isGoMarketSeller, isRestaurantSeller, canManageProducts, context]);

  const filteredCmds = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));
  }, [commands, cmdQuery]);

  const runCmd = (cmd) => {
    if (!cmd) return;
    setCmdOpen(false);
    if (cmd.action) cmd.action();
    else if (cmd.to) history(cmd.to);
  };

  const handleCmdKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCmdIdx((i) => Math.min(filteredCmds.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCmdIdx((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && filteredCmds[cmdIdx]) {
      e.preventDefault();
      runCmd(filteredCmds[cmdIdx]);
    }
  };

  const handleClickMyAcc = (event) => setAnchorMyAcc(event.currentTarget);
  const handleCloseMyAcc = () => setAnchorMyAcc(null);
  const logout = () => {
    setAnchorMyAcc(null);
    context.logout(history);
  };

  const avatarSrc = context?.userData?.avatar || "";
  const initials = getInitials(context?.userData?.name);
  const currentSection =
    ROUTE_TITLES.find((r) => (r.prefix === "/" ? location.pathname === "/" : location.pathname.startsWith(r.prefix)))?.title ||
    "Dashboard";

  const closePanel = () => context?.setIsOpenFullScreenPanel({ open: false });

  const panelTitle = (() => {
    const model = context?.isOpenFullScreenPanel?.model;
    if (model === "Add Product" && GO_MARKET_SHOP_SELLERS.includes(role)) return "Add Shop Product";
    if (model === "Add Product" && role === "RESTAURANT_SELLER") return "Add Menu Item";
    if (model === "Edit Product" && GO_MARKET_SHOP_SELLERS.includes(role)) return "Edit Shop Product";
    if (model === "Edit Product" && role === "RESTAURANT_SELLER") return "Edit Menu Item";
    return model;
  })();

  const model = context?.isOpenFullScreenPanel?.model;

  return (
    <>
      <header
        className={`hd dx w-full h-[auto] py-0 ${
          context.isSidebarOpen === true && context?.windowWidth >= 992
            ? "pl-[22%] pr-5"
            : "px-3 sm:px-5"
        } flex items-center justify-between gap-2 fixed top-0 left-0 z-[50]`}
      >
        <div className="part1 flex items-center gap-2 sm:gap-3 min-w-0">
          {context.isSidebarOpen === false && context?.windowWidth >= 992 && (
            <div className="col">
              <Link to="/">
                <img src={localStorage.getItem("logo")} className="hd-logo w-[145px]" alt="logo" />
              </Link>
            </div>
          )}

          <Button
            className="hd-menu-btn !w-[34px] !h-[34px] !rounded-[4px] !min-w-[34px]"
            onClick={() => context.setisSidebarOpen(!context.isSidebarOpen)}
            aria-label="Toggle menu"
          >
            <RiMenu2Line />
          </Button>

          <span
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-[4px] text-[11px] sm:text-[11.5px] font-bold max-w-[140px] sm:max-w-none truncate"
            style={{
              background: "linear-gradient(135deg,#eef2ff,#fdf2f8)",
              color: "#4338ca",
              border: "1px solid rgba(99,102,241,0.2)",
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: "50%", flexShrink: 0, background: "linear-gradient(135deg,#6366f1,#ec4899)" }} />
            <span className="truncate">{currentSection}</span>
          </span>

          {context.isLogin && (
            <button
              type="button"
              className="hd-cmd-trigger hidden lg:inline-flex"
              onClick={() => { setCmdOpen(true); setCmdQuery(""); setCmdIdx(0); }}
            >
              <FiSearch size={13} />
              <span>Quick jump…</span>
              <span className="hd-cmd-kbd">Ctrl K</span>
            </button>
          )}
        </div>

        <div className="part2 flex items-center justify-end gap-1.5 sm:gap-2.5 flex-shrink-0">
          {context.isLogin && (
            <button
              type="button"
              data-no-spin="true"
              className="lg:hidden inline-flex items-center justify-center w-[32px] h-[32px] rounded-[4px] border border-slate-200 bg-slate-50 text-slate-600"
              onClick={() => { setCmdOpen(true); setCmdQuery(""); setCmdIdx(0); }}
              aria-label="Quick search"
            >
              <FiSearch size={14} />
            </button>
          )}
          <PwaInstallButton className="inline-flex" />
          {canManageProducts && context.isLogin && (
            <button
              type="button"
              className="hd-qbtn inline-flex items-center justify-center"
              onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: "Add Product" })}
              title={isRestaurantSeller ? "Add Dish" : "Add Product"}
            >
              <FiPlus size={14} />
              <span className="hidden sm:inline">{isRestaurantSeller ? "Add Dish" : "Add Product"}</span>
            </button>
          )}

          <a
            href="https://www.zeedaddy.in"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 px-3 h-[32px] rounded-[4px] text-[11px] font-bold no-underline"
            style={{ background: "#0f172a", color: "#fff", boxShadow: "0 4px 10px rgba(0,0,0,0.14)" }}
          >
            Visit Store ↗
          </a>

          {context.isLogin === true ? (
            <div className="relative">
              <span className="hd-avatar" onClick={handleClickMyAcc} role="button" aria-label="Account menu">
                {avatarSrc && !avatarFailed ? (
                  <img src={avatarSrc} alt="" onError={() => setAvatarFailed(true)} />
                ) : (
                  <span
                    style={{
                      position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
                      width: "100%", height: "100%", borderRadius: "50%",
                      background: "linear-gradient(135deg,#4f46e5,#c026d3,#f97316)",
                      color: "#fff", fontSize: 12, fontWeight: 800, border: "2px solid #fff",
                    }}
                  >
                    {initials}
                  </span>
                )}
              </span>

              <Menu
                anchorEl={anchorMyAcc}
                id="account-menu"
                open={openMyAcc}
                onClose={handleCloseMyAcc}
                slotProps={{
                  paper: {
                    elevation: 0,
                    className: "hd-menu dx",
                    sx: {
                      overflow: "visible",
                      filter: "drop-shadow(0px 14px 28px rgba(79,70,229,0.22))",
                      mt: 1.5,
                      "&::before": {
                        content: '""', display: "block", position: "absolute", top: 0, right: 14,
                        width: 10, height: 10, bgcolor: "#f4f6ff", transform: "translateY(-50%) rotate(45deg)", zIndex: 0,
                      },
                    },
                  },
                }}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              >
                <MenuItem onClick={handleCloseMyAcc} className="hd-profile" disableRipple>
                  <div className="flex items-center gap-3">
                    <div className="hd-profile-avatar">
                      {avatarSrc && !avatarFailed ? <img src={avatarSrc} alt="" /> : (
                        <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", background: "#4f46e5", color: "#fff", fontWeight: 800, fontSize: 12 }}>
                          {initials}
                        </div>
                      )}
                    </div>
                    <div className="info">
                      <h3 className="hd-name">{context?.userData?.name}</h3>
                      <p className="hd-email">{context?.userData?.email}</p>
                      {context?.userData?.role && <span className="hd-role">{prettyRole(context.userData.role)}</span>}
                    </div>
                  </div>
                </MenuItem>
                <Divider sx={{ m: "0 !important" }} />

                <Link to="/profile">
                  <MenuItem onClick={handleCloseMyAcc} className="hd-item hd-item--profile flex items-center gap-3" style={{ "--d": "40ms" }}>
                    <span className="hd-item-icon"><FaRegUser /></span>
                    <span className="hd-item-text">Profile</span>
                  </MenuItem>
                </Link>

                <OrderSoundNotifier inline />

                <MenuItem onClick={logout} className="hd-item hd-item--out flex items-center gap-3" style={{ "--d": "100ms" }}>
                  <span className="hd-item-icon"><IoMdLogOut /></span>
                  <span className="hd-item-text">Sign Out</span>
                </MenuItem>
              </Menu>
            </div>
          ) : (
            <Link to="/login">
              <Button className="hd-signin !rounded-[6px]">Sign In</Button>
            </Link>
          )}
        </div>
      </header>

      {/* Global Command Palette */}
      {cmdOpen && (
        <div className="hd-cmd-backdrop dx" onClick={() => setCmdOpen(false)}>
          <div className="hd-cmd-box" onClick={(e) => e.stopPropagation()}>
            <div className="hd-cmd-input-row">
              <FiSearch size={16} color="#6366f1" />
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => { setCmdQuery(e.target.value); setCmdIdx(0); }}
                onKeyDown={handleCmdKey}
                placeholder="Jump to page or action (e.g. RAM, Size, Weight, Orders, Coupons)…"
              />
              <button type="button" onClick={() => setCmdOpen(false)} style={{ border: 0, background: "transparent", cursor: "pointer", color: "#64748b" }}>
                <IoMdClose size={18} />
              </button>
            </div>
            <div className="hd-cmd-list">
              {filteredCmds.map((cmd, idx) => {
                const Icon = cmd.icon;
                return (
                  <button
                    key={cmd.label + cmd.group}
                    type="button"
                    className={`hd-cmd-item${idx === cmdIdx ? " active" : ""}`}
                    onMouseEnter={() => setCmdIdx(idx)}
                    onClick={() => runCmd(cmd)}
                  >
                    <span className="hd-cmd-item-l">
                      <span className="hd-cmd-ico" style={{ background: cmd.color }}><Icon size={13} /></span>
                      <span>{cmd.label}</span>
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <span className="hd-cmd-grp">{cmd.group}</span>
                      <FiArrowRight size={12} />
                    </span>
                  </button>
                );
              })}
              {filteredCmds.length === 0 && (
                <div style={{ padding: 24, textAlign: "center", color: "#94a3b8", fontSize: 12, fontWeight: 600 }}>
                  No matching pages or actions found.
                </div>
              )}
            </div>
            <div className="hd-cmd-foot">
              <span>↑↓ Navigate • Enter Open</span>
              <span>Esc Close</span>
            </div>
          </div>
        </div>
      )}

      <Dialog
        fullScreen
        open={context?.isOpenFullScreenPanel.open}
        onClose={closePanel}
        TransitionComponent={Transition}
        PaperProps={{ className: "dx hd-dialog" }}
      >
        <AppBar className="hd-appbar" sx={{ position: "sticky", top: 0 }} elevation={0}>
          <Toolbar sx={{ minHeight: "48px !important" }}>
            <IconButton edge="start" color="inherit" className="hd-close" onClick={closePanel} aria-label="close">
              <IoMdClose />
            </IconButton>
            <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div" className="hd-title" key={panelTitle}>
              <span>{panelTitle}</span>
            </Typography>
          </Toolbar>
        </AppBar>

        {model === "Add Product" && <AddProduct />}
        {model === "Add Home Slide" && <AddHomeSlide />}
        {model === "Edit Home Slide" && <EditHomeSlide />}
        {model === "Add New Category" && <AddCategory />}
        {model === "Add New Sub Category" && <AddSubCategory />}
        {model === "Add New Address" && <AddAddress />}
        {model === "Edit Category" && <EditCategory />}
        {model === "Edit Product" && <EditProduct />}
        {model === "Add Home Banner List 1" && <AddBannerV1 />}
        {model === "Edit BannerV1" && <EditBannerV1 />}
        {model === "Add Home Banner List2" && <BannerList2_AddBanner />}
        {model === "Edit bannerList2" && <BannerList2_Edit_Banner />}
        {model === "Add Blog" && <AddBlog />}
        {model === "Edit Blog" && <EditBlog />}
      </Dialog>
    </>
  );
};

export default Header;

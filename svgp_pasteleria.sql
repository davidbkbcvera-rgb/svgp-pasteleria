-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 10-12-2026 a las 02:43:49
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `svgp_pasteleria`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuracions`
--

CREATE TABLE `configuracions` (
  `id` int(11) NOT NULL,
  `business` varchar(100) NOT NULL,
  `currency` varchar(10) NOT NULL,
  `categories` text NOT NULL,
  `doughs` text NOT NULL,
  `fillings` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `configuracions`
--

INSERT INTO `configuracions` (`id`, `business`, `currency`, `categories`, `doughs`, `fillings`) VALUES
(1, 'Dulce Trigo', 'Bs', 'Tartas, Bollería, Porciones', 'Hojaldre, Quebrada, Brioche', 'Crema pastelera, Ganache, Frutos rojos');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `inventarios`
--

CREATE TABLE `inventarios` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `unit` varchar(20) NOT NULL,
  `quantity` decimal(10,2) NOT NULL,
  `minimum` decimal(10,2) NOT NULL,
  `expiry` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `inventarios`
--

INSERT INTO `inventarios` (`id`, `name`, `unit`, `quantity`, `minimum`, `expiry`) VALUES
(1, 'Harina de trigo', 'kg', 17.00, 5.00, '2027-01-15'),
(2, 'Mantequilla', 'kg', 1.40, 3.00, '2026-12-06'),
(3, 'Chocolate cobertura', 'kg', 4.00, 2.00, '2027-03-20'),
(4, 'Frutos rojos', 'kg', 1.20, 2.00, '2026-12-03'),
(5, 'Huevos', 'kg', 30.00, 5.00, '2026-12-15');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `logs`
--

CREATE TABLE `logs` (
  `id` int(11) NOT NULL,
  `user` varchar(50) NOT NULL,
  `ip` varchar(50) NOT NULL,
  `event` varchar(20) NOT NULL,
  `browser` varchar(100) NOT NULL,
  `date` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `logs`
--

INSERT INTO `logs` (`id`, `user`, `ip`, `event`, `browser`, `date`) VALUES
(1, 'admin', '::1', 'ingreso', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-04 22:02'),
(2, 'admin', '::1', 'salida', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-07 15:26'),
(3, 'admin', '::1', 'ingreso', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-07 15:27'),
(4, 'admin', '::1', 'salida', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-07 15:31'),
(5, 'caja', '::1', 'ingreso', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-07 15:31'),
(6, 'caja', '::1', 'salida', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-07 15:31'),
(7, 'admin', '::1', 'ingreso', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-07 15:32'),
(8, 'admin', '::1', 'salida', 'Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-07 15:33'),
(9, 'Rodri', '::1', 'ingreso', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-07 15:36'),
(10, 'Rodri', '::1', 'salida', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-07 15:38'),
(11, 'admin', '::1', 'ingreso', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-10 00:54'),
(12, 'admin', '::1', 'salida', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-10 01:28'),
(13, 'Dei', '::1', 'ingreso', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-10 01:31'),
(14, 'Dei', '::1', 'salida', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0', '2026-12-10 01:31');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `mermas`
--

CREATE TABLE `mermas` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `quantity` decimal(10,2) NOT NULL,
  `reason` varchar(255) NOT NULL,
  `date` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `mermas`
--

INSERT INTO `mermas` (`id`, `name`, `quantity`, `reason`, `date`) VALUES
(1, 'Harina de trigo (kg)', 1.00, 'daño', '9/12/2026, 9:06:33 p. m.'),
(2, 'Mantequilla (kg)', 6.00, 'sobrante', '9/12/2026, 9:24:37 p. m.');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pedidos`
--

CREATE TABLE `pedidos` (
  `id` int(11) NOT NULL,
  `customer` varchar(100) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `product` varchar(100) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `total` decimal(10,2) NOT NULL,
  `deposit` decimal(10,2) DEFAULT 0.00,
  `deliveryDate` varchar(20) NOT NULL,
  `status` varchar(30) DEFAULT 'Pendiente',
  `notes` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `pedidos`
--

INSERT INTO `pedidos` (`id`, `customer`, `phone`, `product`, `quantity`, `total`, `deposit`, `deliveryDate`, `status`, `notes`) VALUES
(1, 'Camila Rojas', '70012345', 'Tarta de frutos rojos', 1, 76.00, 30.00, '2026-12-04', 'Entregado', 'Decoración floral'),
(2, 'Diego Pérez', '70067890', 'Cheesecake de maracuyá', 1, 48.00, 0.00, '2026-12-05', 'Pendiente', ''),
(3, 'samuel', '1231243', 'Croissant de mantequilla', 1, 50.00, 0.00, '2026-12-07', 'Pendiente', '');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `category` varchar(50) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `recipe` text DEFAULT NULL,
  `active` tinyint(1) DEFAULT 1,
  `image` longtext DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id`, `name`, `category`, `price`, `stock`, `recipe`, `active`, `image`) VALUES
(1, 'Tarta de frutos rojos', 'Tartas', 30.00, 7, 'Harina 250 g, mantequilla 120 g, frutos rojos 200 g', 1, 'https://media.mykaramelli.com/galeria/recetas/tarta-de-frutos-rojos_423_1.jpg'),
(2, 'Croissant de mantequilla', 'Bollería', 8.00, 21, 'Harina 100 g, mantequilla 35 g, levadura 4 g', 1, 'https://es.cravingsjournal.com/wp-content/uploads/2021/04/croissants-4-1.jpg'),
(3, 'Cheesecake de maracuyá', 'Porciones', 16.00, 9, 'Queso crema 120 g, galleta 45 g, maracuyá 30 g', 1, 'https://www.recetasnestle.cl/sites/default/files/srh_recipes/6a60d55d0a1ccf2f24b4cc6b961adb5f.jpg'),
(4, 'Pan de chocolate', 'Bollería', 10.00, 0, 'Harina 90 g, chocolate 25 g, mantequilla 20 g', 0, 'https://es.cravingsjournal.com/wp-content/uploads/2021/05/pain-au-chocolat-4-500x500.jpg');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'cashier',
  `name` varchar(100) NOT NULL,
  `intentos_fallidos` int(11) DEFAULT 0,
  `bloqueado_hasta` datetime DEFAULT NULL,
  `codigo_recuperacion` varchar(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `username`, `email`, `password`, `role`, `name`, `intentos_fallidos`, `bloqueado_hasta`, `codigo_recuperacion`) VALUES
(1, 'admin', 'admin@svpg.local', '$2b$10$JxZR0r13vxwHHWZkrXw6XuxZ1kpyYDWEqPVPbc3Ti.WKu.Zg2GOGG', 'admin', 'Ana Martínez', 0, NULL, NULL),
(2, 'caja', 'caja@svpg.local', '$2b$10$HRhMe9KdSSe1XmRe7bR4beo.k5bobp/8kPdNJ7eiFqaPUMVeEYJ5i', 'cashier', 'Luis Gómez', 0, NULL, '232207'),
(3, 'horno', 'horno@svpg.local', '$2b$10$D/0imTpRvE1bCe9UE8Pvye0VIKoZ7DSHcNmgKfQIeNiY3YA1RrccS', 'baker', 'María Flores', 0, NULL, NULL),
(4, 'Rodri', 'rodri@example.com', '$2b$10$M9G0MagyvcW/CsjBP6cJleQOL3FmLD5qdSN762uMfdb3KRrTEJ7nG', 'cashier', 'Rodri Perez', 0, NULL, NULL),
(5, 'Dei', 'laimedavid11@gmail.com', '$2b$10$KwvgcEZE0Xqp/MAQBAEnWeukyevEcO69.3RLDhaUjek8OCjpHDCye', 'cashier', 'David Vera', 0, NULL, '353708');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ventas`
--

CREATE TABLE `ventas` (
  `id` int(11) NOT NULL,
  `date` varchar(20) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `items` int(11) NOT NULL,
  `payment` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `ventas`
--

INSERT INTO `ventas` (`id`, `date`, `total`, `items`, `payment`) VALUES
(1, '2026-11-26', 428.00, 28, 'Tarjeta'),
(2, '2026-11-27', 516.00, 34, 'Efectivo'),
(3, '2026-11-28', 382.00, 25, 'QR'),
(4, '2026-11-29', 624.00, 41, 'Efectivo'),
(5, '2026-11-30', 574.00, 37, 'Tarjeta'),
(6, '2026-12-01', 690.00, 46, 'QR'),
(7, '2026-12-02', 732.00, 49, 'Efectivo'),
(8, '2026-12-07', 69.00, 3, 'Tarjeta'),
(9, '2026-12-10', 108.00, 6, 'QR');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `configuracions`
--
ALTER TABLE `configuracions`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `inventarios`
--
ALTER TABLE `inventarios`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `logs`
--
ALTER TABLE `logs`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `mermas`
--
ALTER TABLE `mermas`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `username_2` (`username`),
  ADD UNIQUE KEY `email_2` (`email`),
  ADD UNIQUE KEY `username_3` (`username`),
  ADD UNIQUE KEY `email_3` (`email`);

--
-- Indices de la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `configuracions`
--
ALTER TABLE `configuracions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `inventarios`
--
ALTER TABLE `inventarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `logs`
--
ALTER TABLE `logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT de la tabla `mermas`
--
ALTER TABLE `mermas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `ventas`
--
ALTER TABLE `ventas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

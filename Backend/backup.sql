--
-- PostgreSQL database dump
--

\restrict YfiUdrB2PQMQN4A8LpqAp7eM0kJnBia3fMdNsE4ijsk23Herhai8KefwEkniRzv

-- Dumped from database version 16.16 (Debian 16.16-1.pgdg13+1)
-- Dumped by pg_dump version 16.16 (Debian 16.16-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: drizzle; Type: SCHEMA; Schema: -; Owner: clothing-drizzle
--

CREATE SCHEMA drizzle;


ALTER SCHEMA drizzle OWNER TO "clothing-drizzle";

--
-- Name: gender; Type: TYPE; Schema: public; Owner: clothing-drizzle
--

CREATE TYPE public.gender AS ENUM (
    'men',
    'women',
    'unisex'
);


ALTER TYPE public.gender OWNER TO "clothing-drizzle";

--
-- Name: order_status; Type: TYPE; Schema: public; Owner: clothing-drizzle
--

CREATE TYPE public.order_status AS ENUM (
    'pending',
    'confirmed',
    'shipped',
    'delivered',
    'cancelled'
);


ALTER TYPE public.order_status OWNER TO "clothing-drizzle";

--
-- Name: product_status; Type: TYPE; Schema: public; Owner: clothing-drizzle
--

CREATE TYPE public.product_status AS ENUM (
    'instock',
    'outofstock',
    'ships_later'
);


ALTER TYPE public.product_status OWNER TO "clothing-drizzle";

--
-- Name: provider; Type: TYPE; Schema: public; Owner: clothing-drizzle
--

CREATE TYPE public.provider AS ENUM (
    'google'
);


ALTER TYPE public.provider OWNER TO "clothing-drizzle";

--
-- Name: user_role; Type: TYPE; Schema: public; Owner: clothing-drizzle
--

CREATE TYPE public.user_role AS ENUM (
    'user',
    'admin'
);


ALTER TYPE public.user_role OWNER TO "clothing-drizzle";

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: __drizzle_migrations; Type: TABLE; Schema: drizzle; Owner: clothing-drizzle
--

CREATE TABLE drizzle.__drizzle_migrations (
    id integer NOT NULL,
    hash text NOT NULL,
    created_at bigint,
    name text,
    applied_at timestamp with time zone DEFAULT now()
);


ALTER TABLE drizzle.__drizzle_migrations OWNER TO "clothing-drizzle";

--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE; Schema: drizzle; Owner: clothing-drizzle
--

CREATE SEQUENCE drizzle.__drizzle_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE drizzle.__drizzle_migrations_id_seq OWNER TO "clothing-drizzle";

--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: drizzle; Owner: clothing-drizzle
--

ALTER SEQUENCE drizzle.__drizzle_migrations_id_seq OWNED BY drizzle.__drizzle_migrations.id;


--
-- Name: categories; Type: TABLE; Schema: public; Owner: clothing-drizzle
--

CREATE TABLE public.categories (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.categories OWNER TO "clothing-drizzle";

--
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: clothing-drizzle
--

CREATE SEQUENCE public.categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categories_id_seq OWNER TO "clothing-drizzle";

--
-- Name: categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clothing-drizzle
--

ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;


--
-- Name: collections; Type: TABLE; Schema: public; Owner: clothing-drizzle
--

CREATE TABLE public.collections (
    id integer NOT NULL,
    name character varying(150) NOT NULL,
    slug character varying(180) NOT NULL,
    description text,
    image_url text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.collections OWNER TO "clothing-drizzle";

--
-- Name: collections_id_seq; Type: SEQUENCE; Schema: public; Owner: clothing-drizzle
--

CREATE SEQUENCE public.collections_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.collections_id_seq OWNER TO "clothing-drizzle";

--
-- Name: collections_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clothing-drizzle
--

ALTER SEQUENCE public.collections_id_seq OWNED BY public.collections.id;


--
-- Name: oauth_accounts; Type: TABLE; Schema: public; Owner: clothing-drizzle
--

CREATE TABLE public.oauth_accounts (
    id integer NOT NULL,
    user_id integer NOT NULL,
    type character varying(255) NOT NULL,
    provider public.provider NOT NULL,
    provider_account_id character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.oauth_accounts OWNER TO "clothing-drizzle";

--
-- Name: oauth_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: clothing-drizzle
--

CREATE SEQUENCE public.oauth_accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.oauth_accounts_id_seq OWNER TO "clothing-drizzle";

--
-- Name: oauth_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clothing-drizzle
--

ALTER SEQUENCE public.oauth_accounts_id_seq OWNED BY public.oauth_accounts.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: clothing-drizzle
--

CREATE TABLE public.order_items (
    id integer NOT NULL,
    order_id integer NOT NULL,
    product_id integer,
    variant_id integer,
    name character varying(255) NOT NULL,
    color character varying(50),
    size character varying(30),
    image_url text,
    unit_price numeric(10,2) NOT NULL,
    quantity integer NOT NULL,
    restock boolean DEFAULT false NOT NULL
);


ALTER TABLE public.order_items OWNER TO "clothing-drizzle";

--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: clothing-drizzle
--

CREATE SEQUENCE public.order_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.order_items_id_seq OWNER TO "clothing-drizzle";

--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clothing-drizzle
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: clothing-drizzle
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    user_id integer,
    status public.order_status DEFAULT 'pending'::public.order_status NOT NULL,
    total numeric(10,2) NOT NULL,
    payment_method character varying(20) DEFAULT 'cod'::character varying NOT NULL,
    shipping_name character varying(100) NOT NULL,
    phone character varying(20) NOT NULL,
    address text NOT NULL,
    note text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.orders OWNER TO "clothing-drizzle";

--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: clothing-drizzle
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_id_seq OWNER TO "clothing-drizzle";

--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clothing-drizzle
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: product_collections; Type: TABLE; Schema: public; Owner: clothing-drizzle
--

CREATE TABLE public.product_collections (
    product_id integer NOT NULL,
    collection_id integer NOT NULL
);


ALTER TABLE public.product_collections OWNER TO "clothing-drizzle";

--
-- Name: product_images; Type: TABLE; Schema: public; Owner: clothing-drizzle
--

CREATE TABLE public.product_images (
    id integer NOT NULL,
    product_id integer NOT NULL,
    image_url text NOT NULL,
    is_primary boolean DEFAULT false NOT NULL
);


ALTER TABLE public.product_images OWNER TO "clothing-drizzle";

--
-- Name: product_images_id_seq; Type: SEQUENCE; Schema: public; Owner: clothing-drizzle
--

CREATE SEQUENCE public.product_images_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_images_id_seq OWNER TO "clothing-drizzle";

--
-- Name: product_images_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clothing-drizzle
--

ALTER SEQUENCE public.product_images_id_seq OWNED BY public.product_images.id;


--
-- Name: product_variants; Type: TABLE; Schema: public; Owner: clothing-drizzle
--

CREATE TABLE public.product_variants (
    id integer NOT NULL,
    product_id integer NOT NULL,
    size character varying(30) DEFAULT 'One Size'::character varying NOT NULL,
    color character varying(50) DEFAULT 'Default'::character varying NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    sku character varying(100) NOT NULL,
    price numeric(10,2)
);


ALTER TABLE public.product_variants OWNER TO "clothing-drizzle";

--
-- Name: product_variants_id_seq; Type: SEQUENCE; Schema: public; Owner: clothing-drizzle
--

CREATE SEQUENCE public.product_variants_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_variants_id_seq OWNER TO "clothing-drizzle";

--
-- Name: product_variants_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clothing-drizzle
--

ALTER SEQUENCE public.product_variants_id_seq OWNED BY public.product_variants.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: clothing-drizzle
--

CREATE TABLE public.products (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    image_url text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    slug character varying(255) NOT NULL,
    status public.product_status DEFAULT 'ships_later'::public.product_status NOT NULL,
    gender public.gender DEFAULT 'unisex'::public.gender NOT NULL,
    category_name character varying(255) NOT NULL
);


ALTER TABLE public.products OWNER TO "clothing-drizzle";

--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: clothing-drizzle
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.products_id_seq OWNER TO "clothing-drizzle";

--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clothing-drizzle
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: clothing-drizzle
--

CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    user_role public.user_role DEFAULT 'user'::public.user_role NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO "clothing-drizzle";

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: clothing-drizzle
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO "clothing-drizzle";

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clothing-drizzle
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: __drizzle_migrations id; Type: DEFAULT; Schema: drizzle; Owner: clothing-drizzle
--

ALTER TABLE ONLY drizzle.__drizzle_migrations ALTER COLUMN id SET DEFAULT nextval('drizzle.__drizzle_migrations_id_seq'::regclass);


--
-- Name: categories id; Type: DEFAULT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);


--
-- Name: collections id; Type: DEFAULT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.collections ALTER COLUMN id SET DEFAULT nextval('public.collections_id_seq'::regclass);


--
-- Name: oauth_accounts id; Type: DEFAULT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.oauth_accounts ALTER COLUMN id SET DEFAULT nextval('public.oauth_accounts_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: product_images id; Type: DEFAULT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.product_images ALTER COLUMN id SET DEFAULT nextval('public.product_images_id_seq'::regclass);


--
-- Name: product_variants id; Type: DEFAULT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.product_variants ALTER COLUMN id SET DEFAULT nextval('public.product_variants_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: __drizzle_migrations; Type: TABLE DATA; Schema: drizzle; Owner: clothing-drizzle
--

COPY drizzle.__drizzle_migrations (id, hash, created_at, name, applied_at) FROM stdin;
1	674845c5a3a3f899b8b9548632419c3be3105e70a4a31c6cb6665e8ef3810ff9	1795346905000	20261122112825_cultured_wrecker	2026-12-08 15:50:52.420992+00
2	989fcc460d5db0f731ce6c60dcb7c845ba4aefc2c3d072f753aa0f37895875dd	1795514228000	20261124095708_sharp_senator_kelly	2026-12-08 15:50:52.420992+00
3	1ecb6b393d4f4059cac8e33f71b5dbe4690b554bf80295edc4354c4be6fe351a	1796311037000	20261203151717_little_ego	2026-12-08 15:50:52.420992+00
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: clothing-drizzle
--

COPY public.categories (id, name, description, created_at, updated_at) FROM stdin;
1	Everyday	\N	2026-12-14 15:40:37.243764	2026-12-14 15:40:37.243764
2	Celebration	\N	2026-12-14 15:56:40.848869	2026-12-14 15:56:40.848869
4	Outerwear	\N	2026-12-18 15:11:37.465777	2026-12-18 15:11:37.465777
\.


--
-- Data for Name: collections; Type: TABLE DATA; Schema: public; Owner: clothing-drizzle
--

COPY public.collections (id, name, slug, description, image_url, is_active, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: oauth_accounts; Type: TABLE DATA; Schema: public; Owner: clothing-drizzle
--

COPY public.oauth_accounts (id, user_id, type, provider, provider_account_id, created_at) FROM stdin;
1	1	oauth	google	115267711421594017837	2026-12-08 17:03:11.454452
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: clothing-drizzle
--

COPY public.order_items (id, order_id, product_id, variant_id, name, color, size, image_url, unit_price, quantity, restock) FROM stdin;
1	1	8	11	Dhaka Choli	Red	S	/upload/5ffe9a57-c2d6-4dee-a507-a5422f3689d4.jpg	1200.00	1	t
2	2	9	15	 Cotton Kurta	Blue	S	/upload/12754445-d1d5-4e30-8f3d-52c0813a780e.jpg	1599.00	1	t
3	3	10	18	 Daura Suruwal Set	Grey	S	https://images.pexels.com/photos/20899422/pexels-photo-20899422.jpeg	3299.00	1	t
4	4	11	26	Dhaka Waistcoat	Brown	S	https://images.pexels.com/photos/1105267/pexels-photo-1105267.jpeg	2199.00	1	t
5	5	9	17	 Cotton Kurta	Blue	L	/upload/12754445-d1d5-4e30-8f3d-52c0813a780e.jpg	1599.00	1	t
6	6	10	18	 Daura Suruwal Set	Grey	S	https://images.pexels.com/photos/20899422/pexels-photo-20899422.jpeg	3299.00	1	t
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: clothing-drizzle
--

COPY public.orders (id, user_id, status, total, payment_method, shipping_name, phone, address, note, created_at, updated_at) FROM stdin;
4	1	shipped	2199.00	cod	Shital Pandey	9848610586	Saraswatinagar,Chabahil	\N	2026-12-20 10:56:49.220741	2026-12-21 11:29:58.907
5	2	pending	1599.00	cod	Store Admin	9848610586	Saraswatinagar,Chabahil	\N	2026-12-21 11:30:28.010356	2026-12-21 11:30:28.010356
6	1	cancelled	3299.00	cod	Shital Pandey	9848610586	Saraswatinagar,Chabahil	\N	2026-12-21 16:00:30.682101	2026-12-21 16:00:38.174
1	2	delivered	1200.00	cod	Store Admin	9848610586	Saraswatinagar,Chabahil	asdf	2026-12-20 03:51:17.258189	2026-12-21 16:04:30.75
3	1	delivered	3299.00	cod	Shital Pandey	9848610586	Saraswatinagar,Chabahil	\N	2026-12-20 03:54:24.555507	2026-12-21 16:04:38.606
2	2	delivered	1599.00	cod	Store Admin	9848610586	Saraswatinagar,Chabahil	\N	2026-12-20 03:52:39.623434	2026-12-21 16:04:40.515
\.


--
-- Data for Name: product_collections; Type: TABLE DATA; Schema: public; Owner: clothing-drizzle
--

COPY public.product_collections (product_id, collection_id) FROM stdin;
\.


--
-- Data for Name: product_images; Type: TABLE DATA; Schema: public; Owner: clothing-drizzle
--

COPY public.product_images (id, product_id, image_url, is_primary) FROM stdin;
2	8	/upload/5ffe9a57-c2d6-4dee-a507-a5422f3689d4.jpg	t
3	9	/upload/12754445-d1d5-4e30-8f3d-52c0813a780e.jpg	t
4	10	https://images.pexels.com/photos/20899422/pexels-photo-20899422.jpeg	t
6	11	https://images.pexels.com/photos/1105267/pexels-photo-1105267.jpeg	t
11	15	https://www.hempinnepal.com/wp-content/uploads/2019/01/allo-nettle-waist-coat-600x854.jpg	t
12	14	https://haydenrue.com/wp-content/uploads/2022/10/Nepali-Dhaka-Kurta.jpeg	t
13	13	https://khumbilakoseli.com/wp-content/uploads/2025/07/IMG_7118-scaled.jpeg	t
14	13	https://www.himalayasshop.com/cdn/shop/files/HeavyEmbroideryPashmina_8.jpg?crop=center&height=2400&v=1689497405&width=1600	f
15	13	https://www.himalayasshop.com/cdn/shop/files/Pashmina2024-119.jpg?v=1713088339	f
16	12	https://img.drz.lazcdn.com/static/np/p/f57da27bb293b606b86f22e556336bb4.jpg_720x720q80.jpg	t
17	12	https://dhakatopi.store/cdn/shop/files/dhaka-topi-traditional-nepali-hats-online-6066818.png?v=1760184591	f
19	16	https://images.openai.com/static-rsc-4/yTVs62FchhqlUnYakCsXVeDUhCEFcsaGL3hI3crcam7Pe_FOjiqRUCYBe-Zn5eb2M0r5f7wXsJLjpwK3f3QEpea1oIPBNJ0oIH6QVBz1y16eDwQMlRiUDPGAQoBOr6T_Bo50L6VhVrk2vuAhisox9bxrj9LzZOGTtWP7yW8nBO2qbM99IP4bULavgzwQHJuM?purpose=fullsize	t
20	16	https://i.pinimg.com/736x/88/70/f9/8870f9ed17e39c644279b1ff83631705.jpg	f
\.


--
-- Data for Name: product_variants; Type: TABLE DATA; Schema: public; Owner: clothing-drizzle
--

COPY public.product_variants (id, product_id, size, color, stock, sku, price) FROM stdin;
12	8	M	Red	5	DH-8-2	\N
13	8	L	Red	7	DH-8-3	\N
14	8	XL	Red	3	DH-8-4	\N
16	9	M	Blue	10	DH-9-2	\N
19	10	M	Grey	9	DH-10-2	\N
20	10	L	Grey	8	DH-10-3	\N
21	10	XL	Grey	8	DH-10-4	\N
27	11	M	Brown	5	DH-11-2	\N
28	11	L	Brown	5	DH-11-3	\N
29	11	XL	Brown	3	DH-11-4	\N
11	8	S	Red	4	DH-8-1	\N
15	9	S	Blue	5	DH-9-1	\N
26	11	S	Brown	2	DH-11-1	\N
17	9	L	Blue	7	DH-9-3	\N
18	10	S	Grey	8	DH-10-1	\N
30	14	S	Blue	12	DH-14-47e38bbc	\N
31	14	M	Blue	12	DH-14-243713ea	\N
32	14	XL	Blue	7	DH-14-b9e50a26	\N
33	16	Free	Red	15	DH-16-94a2b02b	\N
34	16	Free	Blue	13	DH-16-4b1e2431	\N
35	16	Free	Black	18	DH-16-fb1a7ff1	\N
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: clothing-drizzle
--

COPY public.products (id, name, description, price, stock, image_url, created_at, updated_at, slug, status, gender, category_name) FROM stdin;
15	Allo (Nettle)	Jacket or Waistcoat made from Himalayan nettle fibre, with a textured, natural look. It's a good fit for an eco-friendly collection.	2200.00	30	https://www.hempinnepal.com/wp-content/uploads/2019/01/allo-nettle-waist-coat-600x854.jpg	2026-12-21 16:14:36.013722	2026-12-21 16:14:36.013722	allo	instock	men	Outerwear
14	Dhaka Kurta	A kurta made with Dhaka fabric or Dhaka trim, combining a traditional pattern with daily comfort.	3200.00	31	https://haydenrue.com/wp-content/uploads/2022/10/Nepali-Dhaka-Kurta.jpeg	2026-12-21 16:12:34.176828	2026-12-21 16:26:31.61	dhaka-kurta	instock	unisex	Celebration
13	Pashmina Shawl	A soft, warm wrap in plain or woven designs. It sells well in winter and as a gift.	1500.00	14	https://khumbilakoseli.com/wp-content/uploads/2025/07/IMG_7118-scaled.jpeg	2026-12-21 16:10:49.007682	2026-12-21 16:58:19.561	pashmina-shawl	outofstock	women	Everyday
12	Dhaka Topi	A cap made from patterned Dhaka fabric and a well-known symbol of Nepali identity. It's small, easy to ship and a good gift item.	900.00	10	https://img.drz.lazcdn.com/static/np/p/f57da27bb293b606b86f22e556336bb4.jpg_720x720q80.jpg	2026-12-21 16:08:42.517746	2026-12-21 16:59:42.181	dhaka-topi	instock	men	Everyday
8	Dhaka Choli	Experience the elegance of traditional Nepali fashion with our Dhaka Choli. Crafted with beautiful Dhaka fabric, it blends cultural heritage with modern style.	1200.00	19	/upload/5ffe9a57-c2d6-4dee-a507-a5422f3689d4.jpg	2026-12-16 15:38:42.480885	2026-12-18 10:04:53.841	dhaka-choli	instock	women	Celebration
16	Dhaka Saree	Celebrate the beauty of Nepali tradition with our elegant Dhaka Saree, beautifully crafted with traditional Dhaka-inspired woven patterns and vibrant colors	3999.00	46	https://images.openai.com/static-rsc-4/yTVs62FchhqlUnYakCsXVeDUhCEFcsaGL3hI3crcam7Pe_FOjiqRUCYBe-Zn5eb2M0r5f7wXsJLjpwK3f3QEpea1oIPBNJ0oIH6QVBz1y16eDwQMlRiUDPGAQoBOr6T_Bo50L6VhVrk2vuAhisox9bxrj9LzZOGTtWP7yW8nBO2qbM99IP4bULavgzwQHJuM?purpose=fullsize	2026-12-21 17:06:46.371074	2026-12-21 17:10:58.94	dhaka-saree	instock	women	Celebration
11	Dhaka Waistcoat	A versatile waistcoat with Dhaka-inspired woven detailing that layers easily over shirts and kurtas.	2199.00	15	https://images.pexels.com/photos/1105267/pexels-photo-1105267.jpeg	2026-12-17 15:25:59.394803	2026-12-18 15:11:50.85	dhaka-waistcoat	instock	men	Outerwear
9	 Cotton Kurta	A comfortable cotton kurta with a clean modern silhouette for daily wear.	1599.00	22	/upload/12754445-d1d5-4e30-8f3d-52c0813a780e.jpg	2026-12-16 16:02:00.413211	2026-12-18 10:05:40.688	cotton-kurta	instock	women	Everyday
10	 Daura Suruwal Set	A contemporary take on the traditional Nepali Daura Suruwal, suitable for cultural occasions and formal gatherings.	3299.00	33	https://images.pexels.com/photos/20899422/pexels-photo-20899422.jpeg	2026-12-17 15:00:12.267853	2026-12-18 10:08:11.391	daura-suruwal-set	instock	men	Celebration
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: clothing-drizzle
--

COPY public.users (id, name, email, password_hash, user_role, created_at) FROM stdin;
1	Shital Pandey	shitalpandey940@gmail.com	$2b$10$Q1Flq3tkoX6wRLoSLw4hRehPszsClMJmllliUsc6xzS5kMEbuCViG	user	2026-12-08 15:58:42.998831
2	Store Admin	admin@dhaga.com	$2b$12$.NsExmzGddeXjjwH1nRvHOgZR.LQ9qCHe7cGdJsgpRsIK1dWgQXw2	admin	2026-12-10 11:24:32.383091
\.


--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE SET; Schema: drizzle; Owner: clothing-drizzle
--

SELECT pg_catalog.setval('drizzle.__drizzle_migrations_id_seq', 3, true);


--
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clothing-drizzle
--

SELECT pg_catalog.setval('public.categories_id_seq', 4, true);


--
-- Name: collections_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clothing-drizzle
--

SELECT pg_catalog.setval('public.collections_id_seq', 1, false);


--
-- Name: oauth_accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clothing-drizzle
--

SELECT pg_catalog.setval('public.oauth_accounts_id_seq', 1, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clothing-drizzle
--

SELECT pg_catalog.setval('public.order_items_id_seq', 6, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clothing-drizzle
--

SELECT pg_catalog.setval('public.orders_id_seq', 6, true);


--
-- Name: product_images_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clothing-drizzle
--

SELECT pg_catalog.setval('public.product_images_id_seq', 51, true);


--
-- Name: product_variants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clothing-drizzle
--

SELECT pg_catalog.setval('public.product_variants_id_seq', 35, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clothing-drizzle
--

SELECT pg_catalog.setval('public.products_id_seq', 16, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clothing-drizzle
--

SELECT pg_catalog.setval('public.users_id_seq', 2, true);


--
-- Name: __drizzle_migrations __drizzle_migrations_pkey; Type: CONSTRAINT; Schema: drizzle; Owner: clothing-drizzle
--

ALTER TABLE ONLY drizzle.__drizzle_migrations
    ADD CONSTRAINT __drizzle_migrations_pkey PRIMARY KEY (id);


--
-- Name: categories categories_name_key; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_name_key UNIQUE (name);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: collections collections_pkey; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.collections
    ADD CONSTRAINT collections_pkey PRIMARY KEY (id);


--
-- Name: collections collections_slug_key; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.collections
    ADD CONSTRAINT collections_slug_key UNIQUE (slug);


--
-- Name: oauth_accounts oauth_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.oauth_accounts
    ADD CONSTRAINT oauth_accounts_pkey PRIMARY KEY (id);


--
-- Name: oauth_accounts oauth_accounts_provider_account_id_key; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.oauth_accounts
    ADD CONSTRAINT oauth_accounts_provider_account_id_key UNIQUE (provider_account_id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: product_collections product_collections_pkey; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.product_collections
    ADD CONSTRAINT product_collections_pkey PRIMARY KEY (product_id, collection_id);


--
-- Name: product_images product_images_pkey; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.product_images
    ADD CONSTRAINT product_images_pkey PRIMARY KEY (id);


--
-- Name: product_variants product_variants_pkey; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_pkey PRIMARY KEY (id);


--
-- Name: product_variants product_variants_sku_key; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_sku_key UNIQUE (sku);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: products products_slug_key; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_slug_key UNIQUE (slug);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: product_size_color_unique; Type: INDEX; Schema: public; Owner: clothing-drizzle
--

CREATE UNIQUE INDEX product_size_color_unique ON public.product_variants USING btree (product_id, size, color);


--
-- Name: oauth_accounts oauth_accounts_user_id_users_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.oauth_accounts
    ADD CONSTRAINT oauth_accounts_user_id_users_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_order_id_orders_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_orders_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_product_id_products_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_products_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;


--
-- Name: order_items order_items_variant_id_product_variants_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_variant_id_product_variants_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variants(id) ON DELETE SET NULL;


--
-- Name: orders orders_user_id_users_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_users_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: product_collections product_collections_collection_id_collections_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.product_collections
    ADD CONSTRAINT product_collections_collection_id_collections_id_fkey FOREIGN KEY (collection_id) REFERENCES public.collections(id) ON DELETE CASCADE;


--
-- Name: product_collections product_collections_product_id_products_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.product_collections
    ADD CONSTRAINT product_collections_product_id_products_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: product_images product_images_product_id_products_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.product_images
    ADD CONSTRAINT product_images_product_id_products_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: product_variants product_variants_product_id_products_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_product_id_products_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: products products_category_name_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clothing-drizzle
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_category_name_fkey FOREIGN KEY (category_name) REFERENCES public.categories(name) ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict YfiUdrB2PQMQN4A8LpqAp7eM0kJnBia3fMdNsE4ijsk23Herhai8KefwEkniRzv


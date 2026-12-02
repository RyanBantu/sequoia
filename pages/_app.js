import Head from "next/head";
import { Fraunces, Manrope } from "next/font/google";
import Layout from "../components/Layout";
import "../styles/globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", weight: ["400", "500", "600"] });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "500", "600", "700"] });

export default function App({ Component, pageProps }) {
  return (
    <div className={`${display.variable} ${sans.variable} app`}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon_package/favicon-32x32.ico" />
      </Head>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </div>
  );
}

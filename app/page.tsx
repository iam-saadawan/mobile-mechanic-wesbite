import Navbar      from '@/components/Navbar';
import Hero        from '@/components/Hero';
import WhyUs       from '@/components/WhyUs';
import Services    from '@/components/Services';
import HowItWorks  from '@/components/HowItWorks';
import About       from '@/components/About';
import BookingForm from '@/components/BookingForm';
import Contact     from '@/components/Contact';
import Footer      from '@/components/Footer';

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <WhyUs />
      <Services />
      <HowItWorks />
      <About />
      <BookingForm />
      <Contact />
      <Footer />
    </main>
  );
}

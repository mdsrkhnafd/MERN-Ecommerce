import {
  Phone,
  Mail,
  GitHub,
  LinkedIn,
  YouTube,
  Instagram,
} from "@mui/icons-material";
import "../componentStyles/Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Section 1 */}
        <div className="footer-section contact">
          <h3>Contact Us</h3>
          <p>
            <Phone fontSize="small" /> Phone : +1 (123) 456-7890
          </p>
          <p>
            <Mail fontSize="small" /> Email : mudasir@gmail.com
          </p>
        </div>

        {/* Section 2 */}
        <div className="footer-section social">
          <h3>Follow me</h3>
          <div className="social-links">
            <a href="" target="_blank">
              <GitHub className="social-icon" />
            </a>
            <a href="" target="_blank">
              <LinkedIn className="social-icon" />
            </a>
            <a href="" target="_blank">
              <YouTube className="social-icon" />
            </a>
            <a href="" target="_blank">
              <Instagram className="social-icon" />
            </a>
          </div>
        </div>

        {/* Section 3 */}
        <div className="footer-section about">
          <h3>About Me</h3>
          <p>
            Providing Mobile and Web development services and consulting to help
            you grow your business.
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2026 Mudasir Khan Developer. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;

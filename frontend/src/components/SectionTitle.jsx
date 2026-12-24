import { motion } from 'framer-motion';

export default function SectionTitle({ tag, title, subtitle }) {
  return (
    <motion.div className="section-title" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
      <span>{tag}</span>
      <h2>{title}</h2>
      {subtitle && <p className="text-muted mx-auto" style={{ maxWidth: 620 }}>{subtitle}</p>}
    </motion.div>
  );
}

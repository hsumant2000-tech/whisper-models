import { User, Mail, Phone, ArrowRight, Shield } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import type { UserProfile } from '../types';

const userSchema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().regex(/^\d{10}$/, "Phone must be exactly 10 digits"),
});

interface RegistrationFormProps {
  onSubmit: (data: UserProfile) => void;
}

export function RegistrationForm({ onSubmit }: RegistrationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<UserProfile>({
    resolver: zodResolver(userSchema),
    mode: "onChange",
  });

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      overflow: 'auto'
    }}>
      {/* Bridgestone Red Accent Circles */}
      <div style={{
        position: 'absolute',
        top: '-10%',
        right: '-5%',
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(229, 36, 33, 0.15) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-10%',
        left: '-5%',
        width: '350px',
        height: '350px',
        background: 'radial-gradient(circle, rgba(229, 36, 33, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{
          width: '100%',
          maxWidth: '500px',
          position: 'relative',
          zIndex: 1
        }}
      >
        {/* Main Card */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          padding: 'clamp(2rem, 5vw, 3rem) clamp(1.5rem, 4vw, 2.5rem)',
          boxShadow: '0 25px 70px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(229, 36, 33, 0.1)',
          border: '1px solid rgba(229, 36, 33, 0.1)'
        }}>
          {/* Header with Bridgestone Logo Style */}
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              style={{
                width: '90px',
                height: '90px',
                background: '#E52421',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                boxShadow: '0 15px 40px rgba(229, 36, 33, 0.4)',
                position: 'relative'
              }}
            >
              <div style={{
                width: '70px',
                height: '70px',
                background: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <User size={36} color="#E52421" strokeWidth={2.5} />
              </div>
            </motion.div>
            <h1 style={{
              fontSize: 'clamp(1.5rem, 4vw, 2rem)',
              fontWeight: 700,
              color: '#1a1a1a',
              marginBottom: '0.5rem',
              letterSpacing: '-0.5px'
            }}>
              Interview Portal
            </h1>
            <p style={{
              color: '#666',
              fontSize: 'clamp(0.875rem, 2vw, 1rem)',
              lineHeight: 1.6,
              maxWidth: '90%',
              margin: '0 auto'
            }}>
              Enter your details to begin your assessment
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Name Input */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                color: '#1a1a1a'
              }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#999',
                  pointerEvents: 'none'
                }}>
                  <User size={20} />
                </div>
                <input
                  {...register("name")}
                  placeholder="John Doe"
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem 0.875rem 3rem',
                    fontSize: '1rem',
                    border: errors.name ? '2px solid #E52421' : '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'all 0.2s',
                    background: 'white',
                    color: '#1a1a1a',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#E52421'}
                  onBlur={(e) => e.target.style.borderColor = errors.name ? '#E52421' : '#e5e7eb'}
                />
              </div>
              {errors.name && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ color: '#E52421', fontSize: '0.875rem', marginTop: '0.5rem', fontWeight: 500 }}
                >
                  {errors.name.message}
                </motion.p>
              )}
            </div>

            {/* Email Input */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                color: '#1a1a1a'
              }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#999',
                  pointerEvents: 'none'
                }}>
                  <Mail size={20} />
                </div>
                <input
                  {...register("email")}
                  placeholder="john@example.com"
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem 0.875rem 3rem',
                    fontSize: '1rem',
                    border: errors.email ? '2px solid #E52421' : '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'all 0.2s',
                    background: 'white',
                    color: '#1a1a1a',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#E52421'}
                  onBlur={(e) => e.target.style.borderColor = errors.email ? '#E52421' : '#e5e7eb'}
                />
              </div>
              {errors.email && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ color: '#E52421', fontSize: '0.875rem', marginTop: '0.5rem', fontWeight: 500 }}
                >
                  {errors.email.message}
                </motion.p>
              )}
            </div>

            {/* Phone Input */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                color: '#1a1a1a'
              }}>
                Phone Number
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#999',
                  pointerEvents: 'none'
                }}>
                  <Phone size={20} />
                </div>
                <input
                  {...register("phone")}
                  placeholder="1234567890"
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem 0.875rem 3rem',
                    fontSize: '1rem',
                    border: errors.phone ? '2px solid #E52421' : '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'all 0.2s',
                    background: 'white',
                    color: '#1a1a1a',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#E52421'}
                  onBlur={(e) => e.target.style.borderColor = errors.phone ? '#E52421' : '#e5e7eb'}
                  onInput={(e: React.FormEvent<HTMLInputElement>) => {
                    const target = e.target as HTMLInputElement;
                    target.value = target.value.replace(/\D/g, "").slice(0, 10);
                    setValue("phone", target.value);
                  }}
                />
              </div>
              {errors.phone && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ color: '#E52421', fontSize: '0.875rem', marginTop: '0.5rem', fontWeight: 500 }}
                >
                  {errors.phone.message}
                </motion.p>
              )}
            </div>

            {/* Submit Button - Bridgestone Red */}
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: '0 20px 50px rgba(229, 36, 33, 0.4)' }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                padding: '1rem',
                fontSize: '1.125rem',
                fontWeight: 700,
                color: 'white',
                background: '#E52421',
                border: 'none',
                borderRadius: '12px',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                marginTop: '1rem',
                transition: 'all 0.3s',
                opacity: isSubmitting ? 0.7 : 1,
                boxShadow: '0 10px 30px rgba(229, 36, 33, 0.3)',
                letterSpacing: '0.5px'
              }}
            >
              <span>START INTERVIEW</span>
              <ArrowRight size={20} />
            </motion.button>

            {/* Privacy Note */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '1rem',
              background: '#f8f9fa',
              borderRadius: '12px',
              marginTop: '0.5rem',
              border: '1px solid #e5e7eb'
            }}>
              <Shield size={18} color="#666" style={{ flexShrink: 0 }} />
              <p style={{
                fontSize: '0.875rem',
                color: '#666',
                margin: 0,
                lineHeight: 1.5
              }}>
                Your data is secure and only used for report generation
              </p>
            </div>
          </form>
        </div>

        {/* Bottom Tip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          style={{
            marginTop: '1.5rem',
            textAlign: 'center',
            color: 'white',
            fontSize: '0.875rem',
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            padding: '1rem',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}
        >
          💡 <strong>Tip:</strong> Use a quiet room and position your camera at eye level for best results
        </motion.div>
      </motion.div>
    </div>
  );
}

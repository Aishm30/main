import React from 'react';
import {
  Box,
  Typography,
  Link,
  IconButton,
  useMediaQuery,
  Container
} from '@mui/material';
import {
  Email as EmailIcon,
  Phone as PhoneIcon,
  Favorite as FavoriteIcon
} from '@mui/icons-material';

const Footer = () => {
  const isMobile = useMediaQuery('(max-width:600px)');
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        background: 'linear-gradient(to right,rgb(67, 151, 180),rgb(67, 151, 180))',
        paddingY: 3,
        marginTop: 'auto',
        borderTop: '1px solid #ddd',
        color: 'white'
      }}
    >
      <Container maxWidth="lg">
        <Box
          display="flex"
          flexDirection={isMobile ? 'column' : 'row'}
          justifyContent="space-between"
          alignItems={isMobile ? 'center' : 'flex-start'}
          textAlign={isMobile ? 'center' : 'left'}
        >
          {/* Left Side: All rights reserved */}
          <Typography variant="body2" sx={{ fontWeight: 'bold', mb: isMobile ? 2 : 0 }}>
            &copy; {currentYear} HMS. All rights reserved.
          </Typography>

          {/* Right Side: Contact info stacked */}
          <Box display="flex" flexDirection="column" alignItems={isMobile ? 'center' : 'flex-end'} gap={1}>
            <Box display="flex" alignItems="center" gap={1}>
              <EmailIcon sx={{ color: 'white' }} />
              <Link href="mailto:support@example.com" underline="hover" sx={{ color: 'white' }}>
                support@example.com
              </Link>
            </Box>

            <Box display="flex" alignItems="center" gap={1}>
              <PhoneIcon sx={{ color: 'white' }} />
              <Link href="tel:+919944536327" underline="hover" sx={{ color: 'white' }}>
                +91 9944536327
              </Link>
            </Box>

            {/* <Typography
              variant="body2"
              sx={{ display: 'flex', alignItems: 'center', fontWeight: 'bold', color: 'white' }}
            >
              Made with <FavoriteIcon sx={{ color: 'white', fontSize: 'small', ml: 0.5 }} /> Aishwarya
            </Typography> */}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;

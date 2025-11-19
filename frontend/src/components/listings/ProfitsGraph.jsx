import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ProfitsGraph = ({ listings, allBookings }) => {
  // Calculate profit data for the past 30 days
  const profitData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Initialize array for 31 days (0-30 days ago)
    const dailyProfits = Array(31).fill(0);
    const labels = Array(31).fill(0).map((_, i) => i);
    
    // Get all user's listing IDs - CONVERT TO STRINGS
    const userListingIds = listings.map(listing => String(listing.id));
    
    console.log('📊 User Listing IDs:', userListingIds);
    console.log('📊 All Bookings:', allBookings);
    
    // Filter bookings for user's listings that are accepted
    const acceptedBookings = allBookings.filter(booking => {
      const isUserListing = userListingIds.includes(String(booking.listingId));
      const isAccepted = booking.status === 'accepted';
      
      console.log(`🔍 Booking ${booking.id}: listingId=${booking.listingId} (${typeof booking.listingId}), status=${booking.status}, isUserListing=${isUserListing}, isAccepted=${isAccepted}`);
      
      return isUserListing && isAccepted;
    });
    
    console.log('✅ Accepted Bookings for User:', acceptedBookings);
    
    // Calculate profit for each day
    acceptedBookings.forEach(booking => {
      console.log('💰 Processing booking:', booking);
      
      // Check if booking has required fields
      if (!booking.dateRange || !booking.dateRange.start || !booking.dateRange.end) {
        console.warn('⚠️ Booking missing dateRange:', booking);
        return;
      }
      
      const checkInDate = new Date(booking.dateRange.start);
      const checkOutDate = new Date(booking.dateRange.end);
      checkInDate.setHours(0, 0, 0, 0);
      checkOutDate.setHours(0, 0, 0, 0);
      
      const totalPrice = booking.totalPrice || 0;
      const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
      const pricePerNight = nights > 0 ? totalPrice / nights : 0;
      
      console.log('💵 Booking Details:', {
        checkIn: checkInDate,
        checkOut: checkOutDate,
        totalPrice,
        nights,
        pricePerNight
      });
      
      // Distribute profit across each night of the stay
      let currentDate = new Date(checkInDate);
      let nightsAdded = 0;
      
     while (currentDate < checkOutDate) {
        const daysAgo = Math.floor((today - currentDate) / (1000 * 60 * 60 * 24));
        
        // Count if within last 30 days (past or near future)
        if (daysAgo >= 0 && daysAgo <= 30) {
            dailyProfits[daysAgo] += pricePerNight;
            nightsAdded++;
            console.log(`✅ Added $${pricePerNight.toFixed(2)} to day ${daysAgo} (${currentDate.toDateString()})`);
        } 
        // Count far-future bookings on "day 0" (today) as committed future income
        else if (daysAgo < 0) {
            dailyProfits[0] += pricePerNight;
            nightsAdded++;
            console.log(`🔮 Added far-future booking $${pricePerNight.toFixed(2)} to today`);
        }
        
        currentDate.setDate(currentDate.getDate() + 1);
    }
      
      console.log(`📊 Total nights added for this booking: ${nightsAdded}`);
    });
    
    console.log('📊 Daily Profits (before reverse):', dailyProfits);
    
    // Reverse arrays so 30 days ago is on the left, today is on the right
    return {
      labels: labels.reverse(),
      profits: dailyProfits.reverse()
    };
  }, [listings, allBookings]);

  console.log('📈 Final Profit Data:', profitData);

  // Calculate summary stats
  const totalProfit = profitData.profits.reduce((sum, profit) => sum + profit, 0);
  const avgDailyProfit = totalProfit / 31;
  const maxProfit = Math.max(...profitData.profits);

  console.log('💰 Summary Stats:', { totalProfit, avgDailyProfit, maxProfit });

  const chartData = {
    labels: profitData.labels,
    datasets: [
      {
        label: 'Daily Profit ($)',
        data: profitData.profits,
        borderColor: 'rgb(236, 72, 153)', // pink-500
        backgroundColor: 'rgba(236, 72, 153, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: 'rgb(236, 72, 153)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };

  
};

export default ProfitsGraph;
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
    
    
    // Filter bookings for user's listings that are accepted
    const acceptedBookings = allBookings.filter(booking => {
      const isUserListing = userListingIds.includes(String(booking.listingId));
      const isAccepted = booking.status === 'accepted';

      
      return isUserListing && isAccepted;
    });
    

    
    // Calculate profit for each day
    acceptedBookings.forEach(booking => {
      
      // Check if booking has required fields
      if (!booking.dateRange || !booking.dateRange.start || !booking.dateRange.end) {
        return;
      }
      
      const checkInDate = new Date(booking.dateRange.start);
      const checkOutDate = new Date(booking.dateRange.end);
      checkInDate.setHours(0, 0, 0, 0);
      checkOutDate.setHours(0, 0, 0, 0);
      
      const totalPrice = booking.totalPrice || 0;
      const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
      const pricePerNight = nights > 0 ? totalPrice / nights : 0;

      
      // Distribute profit across each night of the stay
      let currentDate = new Date(checkInDate);
      let nightsAdded = 0;
      
     while (currentDate < checkOutDate) {
        const daysAgo = Math.floor((today - currentDate) / (1000 * 60 * 60 * 24));
        
        // Count if within last 30 days (past or near future)
        if (daysAgo >= 0 && daysAgo <= 30) {
            dailyProfits[daysAgo] += pricePerNight;
            nightsAdded++;

        } 
        // Count far-future bookings on "day 0" (today) as committed future income
        else if (daysAgo < 0) {
            dailyProfits[0] += pricePerNight;
            nightsAdded++;
  
        }
        
        currentDate.setDate(currentDate.getDate() + 1);
    }
      

    });
    
    // acceptedBookings.forEach(booking => {
    // 
    
    // // Check if booking has required fields
    // if (!booking.dateRange || !booking.dateRange.start || !booking.dateRange.end) {
    //   
    //     return;
    // }
    
    // const checkInDate = new Date(booking.dateRange.start);
    // const checkOutDate = new Date(booking.dateRange.end);
    // checkInDate.setHours(0, 0, 0, 0);
    // checkOutDate.setHours(0, 0, 0, 0);
    
    // const totalPrice = booking.totalPrice || 0;
    // const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    // const pricePerNight = nights > 0 ? totalPrice / nights : 0;
    
    
    // // Distribute profit across each night of the stay
    // let currentDate = new Date(checkInDate);
    // let nightsAdded = 0;
    
    // while (currentDate < checkOutDate) {
    //     const daysAgo = Math.floor((today - currentDate) / (1000 * 60 * 60 * 24));
        
    //    
        
    //     // ONLY count dates that fall within the past 30 days
    //     if (daysAgo >= 0 && daysAgo <= 30) {
    //     dailyProfits[daysAgo] += pricePerNight;
    //     nightsAdded++;
    //    
    //     } else if (daysAgo < 0) {
    //     
    //     } 
        
    //     currentDate.setDate(currentDate.getDate() + 1);
    // }
    
    // });
    
    
    // Reverse arrays so 30 days ago is on the left, today is on the right
    return {
      labels: labels.reverse(),
      profits: dailyProfits.reverse()
    };
  }, [listings, allBookings]);



  // Calculate summary stats
  const totalProfit = profitData.profits.reduce((sum, profit) => sum + profit, 0);
  const avgDailyProfit = totalProfit / 31;
  const maxProfit = Math.max(...profitData.profits);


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

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleColor: '#fff',
        bodyColor: '#fff',
        displayColors: false,
        callbacks: {
          title: (context) => {
            const daysAgo = context[0].label;
            if (daysAgo === '0') return 'Today';
            if (daysAgo === '1') return 'Yesterday';
            return `${daysAgo} days ago`;
          },
          label: (context) => {
            return `Profit: $${context.parsed.y.toFixed(2)}`;
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Days Ago',
          font: {
            size: 14,
            weight: 'bold',
          },
        },
        reverse: false,
        grid: {
          display: false,
        },
        ticks: {
          callback: function(value, index) {
            // Show labels every 5 days
            if (index % 5 === 0) return value;
            return '';
          },
        },
      },
      y: {
        title: {
          display: true,
          text: 'Profit ($)',
          font: {
            size: 14,
            weight: 'bold',
          },
        },
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          callback: function(value) {
            return '$' + value.toFixed(0);
          },
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Profit Overview (Last 30 Days)</h2>
        <p className="text-gray-600 text-sm">Track your earnings from all accepted bookings</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-linear-to-br from-pink-50 to-pink-100 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-pink-600 font-medium">Total Profit</p>
              <p className="text-2xl font-bold text-pink-900">${totalProfit.toFixed(2)}</p>
            </div>
            <div className="bg-pink-200 p-3 rounded-full">
              <svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-linear-to-br from-blue-50 to-blue-100 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium">Avg per Day</p>
              <p className="text-2xl font-bold text-blue-900">${avgDailyProfit.toFixed(2)}</p>
            </div>
            <div className="bg-blue-200 p-3 rounded-full">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-linear-to-br from-green-50 to-green-100 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium">Best Day</p>
              <p className="text-2xl font-bold text-green-900">${maxProfit.toFixed(2)}</p>
            </div>
            <div className="bg-green-200 p-3 rounded-full">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-80 relative">
        {totalProfit === 0 ? (
          <div className="flex items-center justify-center h-full bg-gray-50 rounded-lg">
            <div className="text-center">
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-gray-600 font-medium">No profit data yet</p>
              <p className="text-gray-500 text-sm mt-1">Start accepting bookings to see your earnings here</p>
            </div>
          </div>
        ) : (
          <Line data={chartData} options={options} />
        )}
      </div>

      {/* Info Footer */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-start gap-2 text-sm text-gray-600">
          <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>
            This graph shows daily profits from all your listings based on accepted bookings (past and future). 
            Profits are distributed across the check-in to check-out dates. Future bookings are counted on today's date.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfitsGraph;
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
const getDashboardBlocks = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Date is required in YYYY-MM-DD format' });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const dateRangeQuery = { createdAt: { $gte: startOfDay, $lt: endOfDay } };

    // Run all DB calls in parallel
    const [
      todaysCustomers,
      allCustomers,
      staffList,
      activeCentersCount,
      inactiveCentersCount,
      historicalCashCollection,
      totalCashCollection
    ] = await Promise.all([
      Customer.countDocuments(dateRangeQuery),
      Customer.find(dateRangeQuery).select(
        'paymentOnline1 paymentOnline2 paymentCash1 paymentCash2 cashCommission onlineCommission'
      ),
      User.find({ role: "ClubStaff" }).select('monthlyAttendance'),
      Centre.countDocuments({ status: "active" }),
      Centre.countDocuments({ status: "inactive" }),
      Customer.aggregate([
        {
          $group: {
            _id: null,
            totalCashHistory: {
              $sum: { $add: ["$paymentCash1", "$paymentCash2"] }
            }
          }
        }
      ]),
      CashCollection.aggregate([
        {
          $group: {
            _id: null,
            totalAmountReceived: { $sum: "$amountReceived" }
          }
        }
      ])
    ]);

    // Calculate totals
    let totalOnline = 0;
    let totalCash = 0;
    let totalCommission = 0;

    allCustomers.forEach(customer => {
      totalOnline += (customer.paymentOnline1 || 0) + (customer.paymentOnline2 || 0);
      totalCash += (customer.paymentCash1 || 0) + (customer.paymentCash2 || 0);
      totalCommission += (customer.cashCommission || 0) + (customer.onlineCommission || 0);
    });

    const totalCollection = totalOnline + totalCash;

    // Format today's date as string
    const todayDateString = startOfDay.toISOString().split('T')[0];

    // Count staff present today
    const presentStaffCount = staffList.filter(staff => {
      const attendance = staff.monthlyAttendance || {};
      return attendance[todayDateString];
    }).length;

    // Get historical cash collection total
    const totalCashHistory = historicalCashCollection.length
      ? historicalCashCollection[0].totalCashHistory
      : 0;

    // Get total cash collection from CashCollection
    const totalCashCollectionAmount = totalCashCollection.length
      ? totalCashCollection[0].totalAmountReceived
      : 0;

    // Prepare dashboard blocks
    const blocksData = [
      { id: 1, title: "Today's Customers", value: todaysCustomers, section: "customers" },
      { id: 3, title: "Today's Online Payments", value: `${totalOnline} Rs`, section: "online-collection" },
      { id: 4, title: "Today's Cash Payments", value: `${totalCash} Rs`, section: "cash-collection" },
      { id: 5, title: "Today's Total Payments", value: `${totalCollection} Rs`, section: "total-collection" },
      { id: 6, title: "Today's Commission", value: `${totalCommission} Rs`, section: "commission" },
      { id: 7, title: "All Centers", value: activeCentersCount, section: "center-active" },
      { id: 8, title: "Inactive Centers", value: inactiveCentersCount, section: "center-inactive" },
      { id: 9, title: "Area Manager Collection", value: `${totalCashHistory} Rs`, section: "cash-history" }
    ];

    res.status(200).json(blocksData);

  } catch (error) {
    console.error("Error in getDashboardBlocks:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
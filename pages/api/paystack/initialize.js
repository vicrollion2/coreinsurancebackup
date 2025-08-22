import axios from 'axios';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { email, amount, callback_url, metadata } = req.body;

  try {
    const response = await axios.post(
      'https://api.paystack.co/transaction/initialize',
      {
        email,
        amount,
        callback_url,
        metadata,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.status) {
      return res.status(200).json({
        success: true,
        data: response.data.data,
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Failed to initialize payment',
    });
  } catch (error) {
    console.error('Paystack initialization error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error initializing payment',
    });
  }
}
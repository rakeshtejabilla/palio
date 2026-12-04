import axios from "axios";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";

function loadscript(src) {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

export default async function displayRazorpay(amount, student_id, course_ids) {
  amount = amount * 100;
  const res = await loadscript("https://checkout.razorpay.com/v1/checkout.js");
  if (!res) {
    alert("wrong sdk");
    return;
  }

  const {
    data: {
      data: { createPayment },
    },
  } = await axios.post(import.meta.env.VITE_LLM_BACKEND_BASE_URL, {
    query: `mutation{
  createPayment(input:{
    amount: ${amount},
    student_id: "${student_id}",
    course_id: ${course_ids}
  }){
    amount
    orderId
    currency
  }
}`,
  });

  const options = {
    key: __DEV ? import.meta.env.VITE_RAZORPAY_KEY : "null", // Enter the Key ID generated from the Dashboard
    amount, // Amount is in currency subunits. Default currency is INR. Hence, 50000 refers to 50000 paise
    currency: "INR",
    name: "CommonsCollective",
    description: "Test Transaction",
    image: { logo },
    order_id: createPayment.order_id, //This is a sample Order ID. Pass the `id` obtained in the response of Step 1
    // callback_url: 'https://eneqd3r9zrjok.x.pipedream.net/',
    prefill: {
      name: "Gaurav Kumar",
      email: "gaurav.kumar@example.com",
      contact: window.localStorage.getItem("phoneNumber")
        ? window.localStorage.getItem("phoneNumber")
        : "9000090000",
    },
    notes: {
      address: "Razorpay Corporate Office",
    },
    theme: {
      color: "#3399cc",
    },
    handler: async function (response) {
      const { razorpay_payment_id } = response;
      // setPaymentId(razorpay_payment_id);
      //       const { data } = await axios.post(import.meta.env.VITE_LLM_BACKEND_BASE_URL, {
      //         query: `mutation{
      //   verifyPayment(input:{
      //     paymentId:"${razorpay_payment_id}"

      //   }){
      //     amount
      //     orderId
      //     currency
      //   }
      // }`,
      //       });

      const Token = window.localStorage.getItem("token");

      const config = { headers: { Authorization: `Bearer ${Token}` } };

      const courseSubscribeData = await axios.post(
        import.meta.env.VITE_LLM_BACKEND_BASE_URL,
        {
          query: `mutation{
  createSubscribe(course_id: ${course_ids}, razorpay_id: "${razorpay_payment_id}"){
    message
  }
}`,
        },
        config
      );

      window.location.href = "/cart-page-success";
      // window.location.reload(true);

      let data = [];
      if (JSON.parse(localStorage.getItem("courseIds"))) {
        data = JSON.parse(localStorage.getItem("courseIds"));
      }
      localStorage.setItem("courseIds", JSON.stringify(data.push(course_ids)));
    },
  };
  const __window = window;
  const paymentObject = new __window.Razorpay(options);
  paymentObject.open();
}
const __DEV = "localhost";

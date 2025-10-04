export default function ContextCard({ userType }) {
    const content = {
      farmer: { title: "Crop Health", details: "Soil Moisture: 65% (Optimal)" },
      merchant: { title: "Supply Chain", details: "Stock Level: Moderate" },
      consumer: { title: "Price Comparison", details: "Best Price: ₹2,200/quintal" },
    };
  
    return (
      <div className="card">
        <h2>{content[userType].title}</h2>
        <p>{content[userType].details}</p>
      </div>
    );
  }
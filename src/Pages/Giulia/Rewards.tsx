import useReveal from "../../hooks/useReveal";
import "./Rewards.css";

type Reward = {
    title: string;
    cost: number;
    description: string;
};

export default function Rewards() {
    useReveal();

    const userPoints = 120;

    const rewards: Reward[] = [
        {
            title: "Free Coffee Coupon",
            cost: 50,
            description: "Enjoy a free drink at partner cafés.",
        },
        {
            title: "Health Check Voucher",
            cost: 100,
            description: "Redeem a basic health check at partner clinics.",
        },
        {
            title: "Charity T-shirt",
            cost: 150,
            description: "Receive a People for People T-shirt.",
        },
    ];

    function redeem(reward: Reward) {
        if (userPoints < reward.cost) {
            alert("Not enough points for this reward.");
            return;
        }
        alert(`Redeemed: ${reward.title}`);
    }

    return (
        <main className="rewards-page page-fade">

            <div className="rewards-shell reveal">
                <section className="page-header">
                    <h1>Rewards Center</h1>
                    <p>Turn your contribution into small tokens of appreciation.</p>
                </section>

                <div className="points-banner reveal">
                    Your balance: <span>{userPoints} points</span>
                </div>

                <section className="rewards-list">
                    {rewards.map((reward) => (
                        <article key={reward.title} className="reward-card card-glow reveal">
                            <div>
                                <h2>{reward.title}</h2>
                                <p className="reward-cost">{reward.cost} points</p>
                                <p className="reward-desc">{reward.description}</p>
                            </div>

                            <button className="btn-primary" onClick={() => redeem(reward)}>
                                Redeem
                            </button>
                        </article>
                    ))}
                </section>
            </div>
        </main>
    );
}

import Link from "next/link";
export default function Thanks() {
  return (
    <div className="wrap section stack center">
      <h1>
        Thank <em>you.</em>
      </h1>
      <p>Check your collection for payment status and sharing links.</p>
      <div>
        <Link className="btn" href="/stories">
          My stories
        </Link>
      </div>
    </div>
  );
}

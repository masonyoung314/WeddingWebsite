import Countdown from '../components/Countdown';
import styles from '../styles/index.module.css';
// import both from '../assets/MasonAndSofiaEngagementForWeb.jpg';
import NavBar from '../components/NavBar';

type Props = {}

// TODO: Add Invitations to front page 

function Home({}: Props) {
  return (
    <>
      <div className={styles.homePage}>
        <NavBar/>
        <Countdown />
          {/* <img className={styles.saveDate1} src={invite1} id="imgOne"/>  */}
          {/* <img className={styles.saveDate2} src={invite1} id="imgTwo"/>  */}
      </div>
    </>
  )
}

export default Home;

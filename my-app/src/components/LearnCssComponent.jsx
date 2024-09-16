import styles from "../css/myCss.module.css";
import "../css/my2.css"

const LearnCssComponent = () => {
  // console.log(styles);
  return (
    <>
      {/* <div className="my-text-10 text-orange-700">globalCss applied</div> */}
      {/* <section className={styles.my_text_color}>css module applied</section> */}
      <section className="my_text_color">css applied 1</section>
    </>
  );
};

export default LearnCssComponent;

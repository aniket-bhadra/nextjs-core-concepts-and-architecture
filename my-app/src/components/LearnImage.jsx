import Image from "next/image";
import MyImage from "../../public/images/food.jpg";

const LearnImage = () => {
  return (
    <>
      <Image src={MyImage} fill/>
    </>
  );
};

export default LearnImage;

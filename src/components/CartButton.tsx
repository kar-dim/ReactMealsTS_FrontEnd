import CartButtonStyle from '../styles/CartButton.module.scss';
import cartButtonImg from './../media/cart_icon.png';

interface CartButtonInterface {
   cartItemsCounter: number;
   cartButtonClick(): void;
}

//Button that will show the modal (call cartButtonClick passed to it)
//and shows the current number of cart items
const CartButton = ({ cartItemsCounter, cartButtonClick }: CartButtonInterface) => {
   return (
      <button
         type="button"
         onClick={cartButtonClick}
         className={CartButtonStyle.cart_button}
         aria-label={`Your cart with ${cartItemsCounter} items`}
      >
         <img src={cartButtonImg} width="25px" height="25px" alt="cart icon" />
         <p id={CartButtonStyle.cart_p}>Your Cart</p>
         <div className={CartButtonStyle.cart_count}>
            <p>{cartItemsCounter}</p>
         </div>
      </button>
   );
};

export default CartButton;
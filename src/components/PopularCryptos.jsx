import { useSelector, useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { setSelectedCrypto, setCryptos } from "../redux/tableSlice";
import { fetchAllCryptos } from "../helpers/fetch";
import { formatedPrice } from "../helpers/formatedData";
import { saveSelectedCrypto } from "../helpers/localStorage";

const PopularCryptos = () => {
  const cryptos = useSelector(state => state.table.cryptos) || [];
  const [loadError, setLoadError] = useState('');

  const bitcoin = cryptos.find(item => item.name === 'Bitcoin');
  const bitcoinPrice = bitcoin ? formatedPrice(bitcoin.priceUsd) : '';

  const ethereum = cryptos.find(item => item.name === 'Ethereum');
  const ethereumPrice = ethereum ? formatedPrice(ethereum.priceUsd) : '';

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handlePopularCrypto = (crypto) => {
    dispatch(setSelectedCrypto(crypto))
    navigate("/crypto");
    saveSelectedCrypto(crypto);
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetchAllCryptos();
        dispatch(setCryptos(res.data));
        setLoadError('');
      } catch (error) {
        setLoadError(error.message);
      }
    };

    fetchData();
  }, [dispatch])

  return <div className='popular_block'>
    <p className="popular_title"> Popular cryptocurrencies:</p>
    {loadError && <p role="alert">Не удалось загрузить криптовалюты: {loadError}</p>}
    <div className="popular_cryptos">
      <div className="popular_cryptos_item" onClick={() => bitcoin && handlePopularCrypto(bitcoin)}>
        <p className="popular_name"> Bitcoin</p>
        <p>{bitcoinPrice}$</p>
      </div>
      <div className="popular_cryptos_item" onClick={() => ethereum && handlePopularCrypto(ethereum)}>
        <p className="popular_name">Ethereum</p>
        <p>{ethereumPrice}$</p>
      </div>
    </div>
  </div>
}

export default PopularCryptos;
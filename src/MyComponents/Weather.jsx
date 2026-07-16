import React,{useState,useEffect,useRef} from "react";
import "./Weather.css";

const Weather = () =>{
    
  const inputRef = useRef();
  const [weatherData,setWeatherData] = useState({});
  const [forecast,setForecast] = useState([]);
  const [suggestions,setSuggestions] = useState([]);
  const searchButtonIcon = "https://img.icons8.com/ios-filled/50/search.png";

  const search = async(location) =>{
    if(!location)
    {
      alert("Enter the locations name");
      return;
    }
    try{
      const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${location}&limit=1&appid=${import.meta.env.VITE_API_KEY}`;
      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json();
      if(geoUrl.length==0)
      {
        alert("Loaction not fetching");
        return;
      }
      const {name,state,country,lat,lon} = geoData[0];
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${import.meta.env.VITE_API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      const iconUrl = `http://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
      setWeatherData({
        humidity:data.main.humidity,
        windSpeed:data.wind.speed,
        temperature:Math.floor(data.main.temp),
        location:`${name}${state ? "," + state : ""},${country}`,
        sunrise:new Date(data.sys.sunrise*1000).toLocaleTimeString(),
        sunset:new Date(data.sys.sunset*1000).toLocaleTimeString(),
        icon:iconUrl

      });
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${import.meta.env.VITE_API_KEY}`;
      const forecastRes = await fetch(forecastUrl);
      const forecastData = await forecastRes.json();
      const daily = forecastData.list
                    .filter(item=>item.dt_txt.includes("12:00:00"))
                    .slice(0,5);

                    setForecast(daily);
                    setSuggestions([]);

    }catch(error){
      console.log(error);
      alert("Loaction not found");

    }

  };
  const handleInput = async(value)=>{
    if(value.length<2)
    {
      setSuggestions([]);
      return;
    }
    try{
      const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${value}&limit=5&appid=${import.meta.env.VITE_API_KEY}`;
      const res = await fetch(geoUrl);
      const data = await res.json();

     setSuggestions(data.map(item=>({
      name:item.name,
      state:item.state,
      country:item.country
     })));
    }catch(error){
     console.log(error);

    }

  };
  useEffect(()=>{
    search("London");

  },[]);




  return(
    <div className="weather">
      <div className="searchBar">
        <input
        ref={inputRef}
        type="text"
        placeholder="Enter locations name"
        onChange={(e)=>handleInput(e.target.value)}
        onKeyDown={(e)=>{
          if(e.key=="Enter") search(inputRef.current.value)
        }}
        />
        <img
        src={searchButtonIcon}
        alt="search"
        className="search_icon"
        onClick={()=> search(inputRef.current.value)}
        style={{cursor:"pointer"}}
        />
      </div>
      {suggestions.length>0 && (
        <ul className="suggestions">
          {suggestions.map((city,index)=>(
            <li
            key={index}
            onClick={()=> search(`${city.name}${city.state ? "," + state:""},${city.country}`)}
            >
                {city.name}{city.state ?`,${city.state}`: ""},{city.country}
            </li>
          ))}
        </ul>
      )}
      {weatherData.icon && (
        <img src={weatherData.icon} alt="weather" className="weather_icon"/>
      )}
      <p className="temperature">{weatherData?.temperature}°C</p>
      <p className="location">{weatherData?.location}</p>
      <div className="weather_data">
        <div className="col">
          <span>Humidity</span>
          <p>{weatherData?.humidity}%</p>
          
        </div>
        <div className="col">
          <span>WindSpeed</span>
          <p>{weatherData?.windSpeed}km/h</p>
        </div>
      </div>
      <div className="sun_data">
        <p>Sunrise : {weatherData?.sunrise}</p>
        <p>Sunset : {weatherData?.sunset}</p>
      </div>
      

    <div className="forecast">
      <h3>5 days forecast</h3>
      <div className="forecast_card">
        {forecast.map((day,index)=>(
          <div className="card">
            <p>{new Date(day.dt*1000).toLocaleDateString()}</p>
            <p>{Math.round(day.main.temp)}°C</p>
            <p>{day.weather[0].main}</p>
          </div>
        ))}
      </div>
    </div>

    </div>

  );

};
export default Weather;
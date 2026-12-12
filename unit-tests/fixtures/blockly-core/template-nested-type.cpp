#include <iostream>
#include <map>
#include <vector>
#include <string>
using namespace std;

int main(){map<string,vector<int>> a;a["x"]={1,2};cout<<a.at("x")[1];return 0;}
